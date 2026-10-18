'use client'

import React from 'react'
import { ArrowUpRight, CheckCircle2, Shield } from 'lucide-react'
import { SubscriptionPlan } from '@/lib/subscription/types'

interface CurrentPlanProps {
  plan: SubscriptionPlan
  onUpgrade: () => void
  legacyOverride?: boolean
  status?: string
}

export function CurrentPlan({ plan, onUpgrade, legacyOverride, status = 'active' }: CurrentPlanProps) {
  const isPro = plan.id === 'pro'

  return (
    <section className="border border-[var(--line-bright)] bg-[var(--panel)] p-5 md:p-6 rounded-[var(--radius)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--line)]">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase">
              CURRENT PLAN
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-[10px] font-mono tracking-wider bg-[var(--panel-2)] border border-[var(--line-bright)] text-[var(--muted)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)]" />
              {status.toUpperCase()}
            </span>
            {legacyOverride && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-[10px] font-mono tracking-wider bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)]">
                LEGACY OVERRIDE
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-3">
            <h3 className="text-2xl font-medium text-[var(--text)] tracking-tight m-0">
              {plan.name}
            </h3>
            <span className="font-mono text-sm text-[var(--muted)]">
              {plan.priceDisplay}
              <span className="text-xs text-[var(--faint)]"> {isPro ? '/ month' : 'forever'}</span>
            </span>
          </div>
          <p className="text-xs text-[var(--muted)] mt-1 mb-0 max-w-lg">
            {plan.description}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!isPro ? (
            <button
              type="button"
              onClick={onUpgrade}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius)] text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] transition-colors cursor-pointer"
            >
              <span>Upgrade to Pro</span>
              <ArrowUpRight size={14} />
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)] text-xs font-mono bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)]">
              <CheckCircle2 size={13} />
              <span>Pro Plan Active</span>
            </div>
          )}
        </div>
      </div>

      <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="block font-mono text-[10px] text-[var(--muted)] tracking-wider uppercase mb-1">
            HTTP Check Interval
          </span>
          <span className="font-mono text-xs text-[var(--text)]">
            {plan.limits.minCheckIntervalDisplay}
          </span>
        </div>
        <div>
          <span className="block font-mono text-[10px] text-[var(--muted)] tracking-wider uppercase mb-1">
            Status Pages
          </span>
          <span className="font-mono text-xs text-[var(--text)]">
            {plan.limits.statusPages} Public page{plan.limits.statusPages > 1 ? 's' : ''}
          </span>
        </div>
        <div>
          <span className="block font-mono text-[10px] text-[var(--muted)] tracking-wider uppercase mb-1">
            Billing Frequency
          </span>
          <span className="font-mono text-xs text-[var(--text)]">
            {isPro ? 'Monthly (Beta)' : 'Free forever'}
          </span>
        </div>
        <div>
          <span className="block font-mono text-[10px] text-[var(--muted)] tracking-wider uppercase mb-1">
            Payment Method
          </span>
          <span className="font-mono text-xs text-[var(--muted)]">
            {isPro ? 'Not configured' : 'Not required'}
          </span>
        </div>
      </div>
    </section>
  )
}
