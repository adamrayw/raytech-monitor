'use client'

import React, { useEffect, useRef } from 'react'
import { Check, Sparkles, X, Clock, ShieldCheck } from 'lucide-react'
import { PRO_PLAN } from '@/lib/subscription/plans'

interface UpgradeModalProps {
  isOpen: boolean
  onClose: () => void
  onNotifyWaitlist?: () => void
}

export function UpgradeModal({
  isOpen,
  onClose,
  onNotifyWaitlist,
}: UpgradeModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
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
                UPGRADE PREVIEW
              </span>
            </div>
            <h3
              id="upgrade-modal-title"
              className="text-lg font-medium text-[var(--text)] m-0"
            >
              Upgrade to Pro
            </h3>
            <p className="text-xs text-[var(--muted)] m-0 mt-0.5">
              Unlock higher monitoring capacity and advanced production reliability.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded text-[var(--muted)] hover:text-[var(--text)] transition-colors bg-transparent border-0 cursor-pointer"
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
              Full developer monitoring suite
            </span>
          </div>
          <div className="text-right">
            <span className="font-mono text-2xl font-medium text-[var(--text)]">
              {PRO_PLAN.priceDisplay}
            </span>
            <span className="font-mono text-xs text-[var(--muted)] block">
              {PRO_PLAN.billingPeriod}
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

        {/* Notice of Beta / Coming Soon */}
        <div className="mb-6 p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 text-xs text-[var(--muted)] flex items-start gap-2.5">
          <Clock size={15} className="text-[var(--cyan)] shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-[var(--text)] block text-[11px] mb-0.5">
              Self-serve billing is coming soon
            </strong>
            <span className="text-[11px]">
              Online payment gateways and automated subscription billing are currently in final development. No charges will be made to your account today.
            </span>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-[var(--radius)] text-xs text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line-bright)] bg-transparent transition-colors"
          >
            Maybe Later
          </button>

          <button
            type="button"
            onClick={() => {
              if (onNotifyWaitlist) onNotifyWaitlist()
              onClose()
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--radius)] text-xs font-mono font-medium text-[var(--cyan)] bg-[var(--cyan)]/10 border border-[var(--cyan)]/40 hover:bg-[var(--cyan)]/20 transition-colors"
          >
            <ShieldCheck size={13} />
            <span>Coming Soon</span>
          </button>
        </div>
      </div>
    </div>
  )
}
