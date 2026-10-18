'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, CreditCard, RefreshCw, Sliders } from 'lucide-react'
import { getSubscription, SubscriptionResponse, User } from '@/lib/api'
import { FREE_PLAN, PRO_PLAN } from '@/lib/subscription/plans'
import { DEFAULT_BILLING_SUMMARY } from '@/lib/subscription/mock-subscription'
import { BillingSummary, SubscriptionPlan } from '@/lib/subscription/types'
import { CurrentPlan } from './current-plan'
import { UsageOverview } from './usage-overview'
import { PricingCard } from './pricing-card'
import { PlanComparison } from './plan-comparison'
import { BillingInformation } from './billing-information'
import { UpgradeModal } from './upgrade-modal'

interface BillingViewProps {
  user: User
  onShowToast: (message: string) => void
}

export function BillingView({ user, onShowToast }: BillingViewProps) {
  const router = useRouter()
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false)
  const [subData, setSubData] = useState<SubscriptionResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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

  useEffect(() => {
    fetchSubscription()
  }, [])

  const handleOpenUpgrade = () => {
    setIsUpgradeOpen(true)
  }

  const handleWaitlistNotified = () => {
    onShowToast('Thank you for your interest! We will notify you once Pro billing is live.')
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
            Manage your subscription, inspect monitor usage quotas, and compare plan tiers.
          </p>
        </div>
      </div>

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
      />

      {/* Section B: Usage Overview */}
      <UsageOverview onUpgrade={handleOpenUpgrade} />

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
            onUpgrade={handleOpenUpgrade}
          />
          <PricingCard
            plan={PRO_PLAN}
            isCurrent={isPro}
            onUpgrade={handleOpenUpgrade}
          />
        </div>
      </section>

      {/* Section D: Feature Comparison Table */}
      <PlanComparison />

      {/* Section E: Billing Information */}
      <BillingInformation summary={billingSummary} />

      {/* Upgrade Modal */}
      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        onNotifyWaitlist={handleWaitlistNotified}
      />
    </div>
  )
}
