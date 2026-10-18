'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Check, Sparkles, X, ShieldCheck, Loader2, AlertCircle, ArrowUpRight } from 'lucide-react'
import { PRO_PLAN } from '@/lib/subscription/plans'
import { createCheckoutSession } from '@/lib/api'

interface UpgradeModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccessRedirect?: (checkoutUrl: string) => void
  checkoutAllowed?: boolean
}

export function UpgradeModal({
  isOpen,
  onClose,
  onSuccessRedirect,
  checkoutAllowed = true,
}: UpgradeModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !loading) {
        onClose()
      }
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
      setError(null)
      setLoading(false)
    }
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose, loading])

  if (!isOpen) return null

  const handleProceedToCheckout = async () => {
    setLoading(true)
    setError(null)
    try {
      const session = await createCheckoutSession('pro')
      if (session && session.checkout_url) {
        if (onSuccessRedirect) {
          onSuccessRedirect(session.checkout_url)
        }
        // Redirect browser to Xendit-hosted checkout
        window.location.href = session.checkout_url
      } else {
        throw new Error('Received invalid checkout session from payment gateway.')
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to initialize checkout. Please check your network and try again.'
      setError(msg)
      setLoading(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose()
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="upgrade-modal-title"
        className="modal max-w-lg p-6 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[#0f1417] shadow-2xl animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--line)]">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="font-mono text-[9px] tracking-widest px-2 py-0.5 rounded-[2px] bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)] uppercase">
                <Sparkles size={9} className="inline mr-1" />
                UPGRADE TO PRO
              </span>
              <span className="font-mono text-[9px] tracking-widest px-2 py-0.5 rounded-[2px] bg-amber-500/10 border border-amber-500/30 text-amber-400 uppercase">
                SANDBOX / TEST MODE
              </span>
            </div>
            <h3
              id="upgrade-modal-title"
              className="text-lg font-medium text-[var(--text)] m-0"
            >
              Confirm Pro Subscription
            </h3>
            <p className="text-xs text-[var(--muted)] m-0 mt-0.5">
              Unlock higher monitoring capacity and advanced production reliability.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="p-1 rounded text-[var(--muted)] hover:text-[var(--text)] transition-colors bg-transparent border-0 cursor-pointer disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        {/* Pricing & Summary Banner */}
        <div className="my-5 p-4 rounded-[var(--radius)] border border-[var(--cyan)]/30 bg-[#0d1c22]/50 flex items-baseline justify-between">
          <div>
            <span className="font-mono text-[10px] text-[var(--cyan)] uppercase tracking-wider block">
              {PRO_PLAN.name} Plan
            </span>
            <span className="text-xs text-[var(--muted)]">
              30 days full Pro access • One-time payment
            </span>
          </div>
          <div className="text-right">
            <span className="font-mono text-2xl font-medium text-[var(--text)]">
              {PRO_PLAN.priceDisplay}
            </span>
            <span className="font-mono text-xs text-[var(--muted)] block">
              / 30 days
            </span>
          </div>
        </div>

        {/* Key Benefits */}
        <div className="mb-5">
          <span className="block font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase mb-2.5">
            PRO INCLUDES
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 text-[var(--text)]">
              <Check size={14} className="text-[var(--cyan)] shrink-0" />
              <span>20 HTTP Monitors</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--text)]">
              <Check size={14} className="text-[var(--cyan)] shrink-0" />
              <span>1-Minute Check Intervals</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--text)]">
              <Check size={14} className="text-[var(--cyan)] shrink-0" />
              <span>20 Heartbeat Monitors</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--text)]">
              <Check size={14} className="text-[var(--cyan)] shrink-0" />
              <span>5 Public Status Pages</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--text)]">
              <Check size={14} className="text-[var(--cyan)] shrink-0" />
              <span>SSL Expiry Monitoring</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--text)]">
              <Check size={14} className="text-[var(--cyan)] shrink-0" />
              <span>Instant Email Alerts</span>
            </div>
          </div>
        </div>

        {/* Payment Security & Details Box */}
        <div className="mb-5 p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 text-xs text-[var(--muted)] flex items-start gap-2.5">
          <ShieldCheck size={16} className="text-[var(--cyan)] shrink-0 mt-0.5" />
          <div className="leading-relaxed text-[11px]">
            <strong className="text-[var(--text)] block mb-0.5">
              Secure Xendit Checkout
            </strong>
            <span>
              One-time payment of Rp49,000 for 30 days of Pro access. No recurring debit, no saved card credentials. You will be redirected to Xendit to complete payment via QRIS, Virtual Account, or E-Wallet.
            </span>
          </div>
        </div>

        {/* Sandbox Restricted Notice */}
        {!checkoutAllowed && (
          <div className="mb-5 p-3.5 rounded-[var(--radius)] border border-amber-500/30 bg-amber-500/10 text-amber-200 text-xs flex items-start gap-2.5">
            <AlertCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="block font-mono text-[11px] text-amber-300 uppercase tracking-wider">
                Akses Uji Coba Terbatas (Sandbox Mode)
              </strong>
              <p className="m-0 text-[11px] leading-relaxed text-amber-200/90">
                Payment gateway saat ini beroperasi dalam mode Sandbox pengujian dan dibatasi hanya untuk akun penguji terdaftar. Pembelian publik belum dibuka untuk mencegah transaksi keliru.
              </p>
              <p className="m-0 text-[11px] text-amber-200/80">
                Untuk mengajukan akses pengujian atau aktivasi manual, silakan hubungi tim dukungan di{' '}
                <a href="mailto:alerts@raytech.cloud" className="text-amber-300 underline font-mono">
                  alerts@raytech.cloud
                </a>
                .
              </p>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 rounded-[var(--radius)] border border-[#552b35] bg-[#1d1215] text-xs text-[var(--red)] flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <div className="flex-1">
              <strong>Checkout error: </strong>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-[var(--radius)] text-xs text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line-bright)] bg-transparent transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleProceedToCheckout}
            disabled={loading || !checkoutAllowed}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius)] text-xs font-mono font-medium transition-colors border-0 ${
              !checkoutAllowed
                ? 'bg-[var(--panel-2)] text-[var(--muted)] border border-[var(--line)] cursor-not-allowed opacity-60'
                : 'text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] cursor-pointer disabled:opacity-75 disabled:cursor-wait'
            }`}
          >
            {loading ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Redirecting to Xendit...</span>
              </>
            ) : !checkoutAllowed ? (
              <span>Sandbox Access Restricted</span>
            ) : (
              <>
                <span>Continue to Payment</span>
                <ArrowUpRight size={14} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
