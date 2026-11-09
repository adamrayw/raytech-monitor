'use client'

import React from 'react'
import { AlertTriangle, ArrowUpRight, CheckCircle2, Clock, ShieldAlert } from 'lucide-react'
import { SubscriptionPlan } from '@/lib/subscription/types'

interface CurrentPlanProps {
  plan: SubscriptionPlan
  onUpgrade: () => void
  legacyOverride?: boolean
  status?: string
  currentPeriodEnd?: string | null
  currentPeriodEndWib?: string | null
  remainingSeconds?: number
  isExpiredPro?: boolean
  autoRenew?: boolean
  checkoutAllowed?: boolean
}

function formatWibDate(isoString: string | null | undefined): string {
  if (!isoString) return 'N/A'
  try {
    const d = new Date(isoString)
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(d) + ' WIB'
  } catch {
    return 'N/A'
  }
}

export function CurrentPlan({
  plan,
  onUpgrade,
  legacyOverride,
  status = 'active',
  currentPeriodEnd,
  currentPeriodEndWib,
  isExpiredPro,
  autoRenew = false,
  checkoutAllowed = false,
}: CurrentPlanProps) {
  const isPro = plan.id === 'pro'
  const isExpired = status === 'expired' || Boolean(isExpiredPro)

  // Calculate remaining days & hours for Pro
  let daysRemaining: number | null = null
  let hoursRemaining: number | null = null
  let isUnder7Days = false
  let isUnder24Hours = false
  let remainingTimeDisplay = ''

  if (isPro && currentPeriodEnd) {
    try {
      const diffMs = new Date(currentPeriodEnd).getTime() - Date.now()
      if (diffMs > 0) {
        const totalHours = Math.floor(diffMs / (1000 * 60 * 60))
        daysRemaining = Math.floor(totalHours / 24)
        hoursRemaining = totalHours % 24

        if (daysRemaining > 0) {
          remainingTimeDisplay = `${daysRemaining}d ${hoursRemaining}h remaining`
        } else {
          remainingTimeDisplay = `${totalHours}h remaining`
        }

        if (daysRemaining <= 7) {
          isUnder7Days = true
        }
        if (totalHours <= 24) {
          isUnder24Hours = true
        }
      } else {
        remainingTimeDisplay = 'Expired'
      }
    } catch {
      daysRemaining = null
    }
  }

  const wibFormatted = currentPeriodEndWib || formatWibDate(currentPeriodEnd)

  return (
    <section className="border border-[var(--line-bright)] bg-[var(--panel)] p-5 md:p-6 rounded-[var(--radius)]">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--line)]">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase">
              CURRENT PLAN
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-[10px] font-mono tracking-wider bg-[var(--panel-2)] border border-[var(--line-bright)] text-[var(--muted)]">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isPro && status === 'active'
                    ? 'bg-[var(--green)]'
                    : isExpired
                    ? 'bg-amber-400'
                    : 'bg-[var(--cyan)]'
                }`}
              />
              {isExpired ? 'PLAN EXPIRED' : isPro ? 'PRO ACTIVE' : 'FREE ACTIVE'}
            </span>
            {legacyOverride && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-[10px] font-mono tracking-wider bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)]">
                LEGACY OVERRIDE
              </span>
            )}
            {isPro && isUnder24Hours && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-[10px] font-mono tracking-wider bg-rose-500/15 border border-rose-500/40 text-rose-300">
                <AlertTriangle size={11} />
                EXPIRES IN &lt;24H
              </span>
            )}
            {isPro && !isUnder24Hours && isUnder7Days && daysRemaining !== null && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-[10px] font-mono tracking-wider bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Clock size={11} />
                EXPIRING IN {daysRemaining} DAY{daysRemaining !== 1 ? 'S' : ''}
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-3">
            <h3 className="text-2xl font-medium text-[var(--text)] tracking-tight m-0">
              {plan.name}
            </h3>
            <span className="font-mono text-sm text-[var(--muted)]">
              {plan.priceDisplay}
              <span className="text-xs text-[var(--faint)]"> {isPro ? '/ 30-day pass' : 'forever'}</span>
            </span>
          </div>
          <p className="text-xs text-[var(--muted)] mt-1 mb-0 max-w-lg">
            {plan.description}
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex items-center gap-2">
          {!isPro ? (
            <button
              type="button"
              onClick={onUpgrade}
              disabled={!checkoutAllowed}
              className="min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius)] text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>{checkoutAllowed ? (isExpired ? 'Reactivate Pro' : 'Upgrade to Pro') : 'Checkout unavailable'}</span>
              <ArrowUpRight size={14} />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)] text-xs font-mono bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)]">
                <CheckCircle2 size={13} />
                <span>Pro Active</span>
              </div>
              <button
                type="button"
                onClick={onUpgrade}
                disabled={!checkoutAllowed}
                className="min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)] text-xs font-mono text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line)] hover:border-[var(--line-bright)] bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
                title={checkoutAllowed ? 'Purchases add 30 days to your existing expiration date' : 'Checkout is unavailable'}
              >
                <span>{checkoutAllowed ? 'Extend Pro (+30d)' : 'Checkout unavailable'}</span>
                <ArrowUpRight size={12} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Notice Banner for Expired Pro */}
      {isExpired && !isPro && (
        <div className="mt-4 p-3.5 rounded-[var(--radius)] border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200 flex items-start gap-2.5">
          <ShieldAlert size={16} className="shrink-0 mt-0.5 text-amber-400" />
          <div className="space-y-1">
            <strong className="block font-medium text-amber-300">
              Your Pro access has expired &bull; All resources remain saved
            </strong>
            <p className="m-0 text-[11px] leading-relaxed text-amber-200/90">
              Your account has transitioned to Free quotas (3 HTTP monitors, 1 Heartbeat, 1 Status Page). Monitors beyond Free limits are paused from automated scheduling. You can reactivate Pro at any time to immediately restore full checks.
            </p>
          </div>
        </div>
      )}

      {/* Notice for Pro Expiring Soon (<24h) */}
      {isPro && isUnder24Hours && (
        <div className="mt-4 p-3.5 rounded-[var(--radius)] border border-rose-500/30 bg-rose-500/10 text-xs text-rose-200 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={16} className="shrink-0 mt-0.5 text-rose-400" />
            <div>
              <strong className="block font-medium text-rose-300">
                Action Recommended: Pro expires in {remainingTimeDisplay}
              </strong>
              <p className="m-0 text-[11px] leading-relaxed text-rose-200/90">
                Your plan does not auto-renew. Extend your Pro subscription to maintain 1-minute check intervals and continuous SSL monitoring.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onUpgrade}
            className="shrink-0 px-2.5 py-1 text-xs font-mono font-medium rounded bg-rose-500 text-white hover:bg-rose-400 transition-colors cursor-pointer border-0"
          >
            Extend (+30d)
          </button>
        </div>
      )}

      {/* Grid of Details */}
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
            Access Duration
          </span>
          <span className="font-mono text-xs text-[var(--text)]">
            {isPro
              ? currentPeriodEnd
                ? `${wibFormatted} (${remainingTimeDisplay})`
                : '30 Days Pass'
              : isExpired
              ? 'Expired (Free tier active)'
              : 'Free forever'}
          </span>
        </div>
        <div>
          <span className="block font-mono text-[10px] text-[var(--muted)] tracking-wider uppercase mb-1">
            Auto Renewal
          </span>
          <span className="font-mono text-xs text-[var(--muted)]">
            {isPro ? 'Off (Manual pass)' : 'Not applicable'}
          </span>
        </div>
      </div>
    </section>
  )
}

