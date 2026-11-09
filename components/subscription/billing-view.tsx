'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  RefreshCw,
  Sliders,
  X,
  XCircle,
} from 'lucide-react'
import {
  getBillingTransactions,
  getSubscription,
  getBillingOrder,
  PaymentTransactionItem,
  recordProductEvent,
  SubscriptionResponse,
  User,
} from '@/lib/api'
import { FREE_PLAN, PRO_PLAN } from '@/lib/subscription/plans'
import { DEFAULT_BILLING_SUMMARY } from '@/lib/subscription/mock-subscription'
import { BillingSummary, SubscriptionPlan } from '@/lib/subscription/types'
import { CurrentPlan } from './current-plan'
import { UsageOverview } from './usage-overview'
import { PricingCard } from './pricing-card'
import { PlanComparison } from './plan-comparison'
import { BillingInformation } from './billing-information'
import { BillingHistory } from './billing-history'
import { UpgradeModal } from './upgrade-modal'

interface BillingViewProps {
  user: User
  onShowToast: (message: string) => void
}

interface RedirectNotice {
  type: 'pending' | 'success' | 'failed' | 'expired'
  message: string
  checkoutId?: string
}

export function BillingView({ user, onShowToast }: BillingViewProps) {
  const router = useRouter()
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false)
  const [subData, setSubData] = useState<SubscriptionResponse | null>(null)
  const [transactions, setTransactions] = useState<PaymentTransactionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [txLoading, setTxLoading] = useState(false)
  const [txError, setTxError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [redirectNotice, setRedirectNotice] = useState<RedirectNotice | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const fetchSubscription = () => {
    setLoading(true)
    setError(null)
    getSubscription()
      .then((res) => {
        setSubData(res)
      })
      .catch(() => {
        setError('Unable to load subscription details from backend.')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  const fetchTransactions = () => {
    setTxLoading(true)
    setTxError(null)
    getBillingTransactions(20, 0)
      .then((res) => {
        setTransactions(res.items || [])
      })
      .catch((requestError) => {
        setTxError(
          requestError instanceof Error
            ? requestError.message
            : 'Unable to load billing history.',
        )
      })
      .finally(() => {
        setTxLoading(false)
      })
  }

  useEffect(() => {
    fetchSubscription()
    fetchTransactions()

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchSubscription()
        fetchTransactions()
        setRefreshKey((k) => k + 1)
      }
    }

    window.addEventListener('focus', handleVisibilityChange)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('focus', handleVisibilityChange)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  useEffect(() => {
    if (!subData) return
    void recordProductEvent('pricing_viewed', {
      page_path: '/settings/billing',
      plan: subData.plan || 'free',
    }).catch(() => undefined)
  }, [subData])

  // Handle return flow from gateway redirect (e.g. QRISGate returnUrl)
  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const checkoutId = params.get('checkout_id') || params.get('merchantOrderId') || params.get('external_order_id')

    if (!checkoutId) return

    setRedirectNotice({
      type: 'pending',
      message: 'Memverifikasi status pembayaran dengan gateway pembayaran...',
      checkoutId,
    })

    let attempts = 0
    const maxAttempts = 10 // Poll up to 30s (10 x 3s)

    const pollInterval = window.setInterval(async () => {
      attempts += 1
      try {
        const res = await getBillingOrder(checkoutId)
        // Strict: ONLY res.status === 'PAID' indicates verified payment!
        if (res.status === 'PAID') {
          window.clearInterval(pollInterval)
          setRedirectNotice({
            type: 'success',
            message: 'Pembayaran terverifikasi! Langganan Raytech Monitor Pro Anda telah aktif selama 30 hari.',
            checkoutId,
          })
          onShowToast('Langganan Pro berhasil diaktifkan!')
          setRefreshKey((k) => k + 1)
          fetchSubscription()
          fetchTransactions()
          window.history.replaceState({}, '', window.location.pathname)
        } else if (res.status === 'FAILED' || res.status === 'CANCELED') {
          window.clearInterval(pollInterval)
          setRedirectNotice({
            type: 'failed',
            message: 'Pembayaran tidak selesai atau dibatalkan. Tidak ada dana yang ditarik dari akun Anda.',
            checkoutId,
          })
          fetchTransactions()
          window.history.replaceState({}, '', window.location.pathname)
        } else if (res.status === 'EXPIRED') {
          window.clearInterval(pollInterval)
          setRedirectNotice({
            type: 'expired',
            message: 'Sesi pembayaran ini telah kedaluwarsa. Anda dapat membuat sesi baru kapan saja.',
            checkoutId,
          })
          fetchTransactions()
          window.history.replaceState({}, '', window.location.pathname)
        } else if (attempts >= maxAttempts) {
          window.clearInterval(pollInterval)
          setRedirectNotice({
            type: 'pending',
            message: 'Pembayaran masih diproses. Gateway pembayaran sedang memproses transaksi Anda. Akun Pro akan aktif otomatis setelah terkonfirmasi.',
            checkoutId,
          })
          fetchTransactions()
        }
      } catch {
        if (attempts >= maxAttempts) {
          window.clearInterval(pollInterval)
        }
      }
    }, 3000)

    return () => window.clearInterval(pollInterval)
  }, [onShowToast])

  const checkoutAllowed = Boolean(
    subData?.checkout_allowed ?? subData?.billing_summary?.checkout_allowed,
  )

  const handleOpenUpgrade = () => {
    if (!checkoutAllowed) return
    void recordProductEvent('upgrade_clicked', { page_path: '/settings/billing' }).catch(() => undefined)
    setIsUpgradeOpen(true)
  }

  const effectivePlanId = subData?.plan || 'free'
  const isPro = effectivePlanId === 'pro'
  const currentPlanObj: SubscriptionPlan = isPro ? PRO_PLAN : FREE_PLAN

  const billingSummary: BillingSummary = subData?.billing_summary
    ? {
        planId: (subData.billing_summary.plan_id as any) || 'free',
        planName: subData.billing_summary.plan_name,
        status: (subData.billing_summary.status as any) || 'active',
        statusDisplay: subData.billing_summary.status_display,
        paymentMethod: subData.billing_summary.payment_method,
        billingCycle: subData.billing_summary.billing_cycle,
        renewalDate: subData.billing_summary.renewal_date,
        invoicesCount: subData.billing_summary.invoices_count,
      }
    : DEFAULT_BILLING_SUMMARY

  return (
    <div className="page-section space-y-8">
      {/* Settings Subnav Tabs */}
      <div className="settings-subnav">
        <button
          type="button"
          className="settings-subnav-btn"
          onClick={() => router.push('/settings')}
        >
          <Sliders size={13} />
          Notifications
        </button>
        <button type="button" className="settings-subnav-btn active">
          <CreditCard size={13} />
          Billing &amp; Plan
        </button>
      </div>

      {/* Page Intro */}
      <div className="page-intro !mb-6">
        <div>
          <span className="eyebrow" style={{ color: 'var(--cyan)' }}>
            SUBSCRIPTION &amp; BILLING
          </span>
          <h2 className="text-2xl md:text-3xl font-medium tracking-tight text-[var(--text)] mt-1.5 mb-1">
            Billing &amp; Plan
          </h2>
          <p className="text-xs md:text-sm text-[var(--muted)] m-0">
            Manage your subscription, inspect monitor usage quotas, and purchase Pro securely via QRISGate.
          </p>
        </div>
      </div>

      {/* Return Flow Notice Banner */}
      {redirectNotice && (
        <div
          className={`p-4 rounded-[var(--radius)] border flex items-start justify-between gap-3 animate-in fade-in duration-200 ${
            redirectNotice.type === 'success'
              ? 'border-[var(--green)]/30 bg-[var(--green)]/10 text-[var(--green)]'
              : redirectNotice.type === 'pending'
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}
        >
          <div className="flex items-start gap-3">
            {redirectNotice.type === 'success' && (
              <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
            )}
            {redirectNotice.type === 'pending' && (
              <Loader2 size={18} className="animate-spin shrink-0 mt-0.5" />
            )}
            {(redirectNotice.type === 'failed' || redirectNotice.type === 'expired') && (
              <XCircle size={18} className="shrink-0 mt-0.5" />
            )}
            <div>
              <strong className="block text-xs font-mono uppercase tracking-wider mb-0.5">
                {redirectNotice.type === 'success'
                  ? 'Payment Confirmed'
                  : redirectNotice.type === 'pending'
                  ? 'Payment Processing'
                  : 'Payment Not Completed'}
              </strong>
              <p className="text-xs m-0 leading-relaxed text-[var(--text)]">
                {redirectNotice.message}
              </p>
              {(redirectNotice.type === 'failed' || redirectNotice.type === 'expired') && (
                <button
                  type="button"
                  onClick={handleOpenUpgrade}
                  className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)] text-xs font-mono bg-[var(--cyan)] text-[var(--bg)] font-medium hover:bg-[#a5f3fc] transition-colors cursor-pointer"
                >
                  <span>Try Again</span>
                  <ArrowUpRight size={12} />
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setRedirectNotice(null)}
            className="p-1 rounded text-[var(--muted)] hover:text-[var(--text)] transition-colors bg-transparent border-0 cursor-pointer"
            aria-label="Dismiss notice"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-[var(--radius)] border border-[#552b35] bg-[#1d1215] text-xs text-[var(--red)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchSubscription}
            className="p-1 hover:text-[var(--text)] border-0 bg-transparent text-[var(--muted)] cursor-pointer"
          >
            <RefreshCw size={12} />
          </button>
        </div>
      )}

      {/* Section A: Current Plan */}
      <CurrentPlan
        plan={currentPlanObj}
        onUpgrade={handleOpenUpgrade}
        legacyOverride={subData?.legacy_override}
        status={subData?.status || 'active'}
        currentPeriodEnd={subData?.current_period_end}
        currentPeriodEndWib={subData?.current_period_end_wib}
        remainingSeconds={subData?.remaining_seconds ?? undefined}
        isExpiredPro={subData?.is_expired_pro}
        autoRenew={subData?.auto_renew ?? false}
        checkoutAllowed={checkoutAllowed}
      />

      {/* Section B: Usage Overview */}
      <UsageOverview
        onUpgrade={handleOpenUpgrade}
        refreshKey={refreshKey}
        checkoutAllowed={checkoutAllowed}
      />

      {/* Section C: Available Plans (Pricing Cards) */}
      <section className="space-y-4">
        <div>
          <span className="font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase block mb-1">
            TIERS &amp; PRICING
          </span>
          <h4 className="text-sm font-medium text-[var(--text)] m-0">
            Available Plans
          </h4>
          <p className="text-xs text-[var(--muted)] m-0 mt-0.5">
            Transparent pricing designed for individual developers and growing production systems.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <PricingCard
            plan={FREE_PLAN}
            isCurrent={!isPro}
            isUserOnHigherPlan={isPro}
            onUpgrade={handleOpenUpgrade}
            checkoutAllowed={checkoutAllowed}
          />
          <PricingCard
            plan={PRO_PLAN}
            isCurrent={isPro}
            onUpgrade={handleOpenUpgrade}
            checkoutAllowed={checkoutAllowed}
          />
        </div>
      </section>

      {/* Section D: Feature Comparison Table */}
      <PlanComparison />

      {/* Section E: Billing Information */}
      <BillingInformation summary={billingSummary} />

      {/* Section F: Billing History (Payment Transactions) */}
      <BillingHistory
        transactions={transactions}
        loading={txLoading}
        error={txError}
        onRefresh={fetchTransactions}
      />

      {/* Upgrade Modal */}
      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        onPaymentSuccess={() => {
          setIsUpgradeOpen(false)
          fetchSubscription()
          fetchTransactions()
          onShowToast('Pro subscription activated successfully!')
        }}
        checkoutAllowed={checkoutAllowed}
      />
    </div>
  )
}
