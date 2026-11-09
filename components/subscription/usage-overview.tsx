'use client'

import React, { useEffect, useState } from 'react'
import { Activity, AlertTriangle, Globe, Heart, RefreshCw } from 'lucide-react'
import { getSubscriptionUsage, SubscriptionUsageResponse } from '@/lib/api'
import { FREE_PLAN } from '@/lib/subscription/plans'
import { SubscriptionUsage } from '@/lib/subscription/types'
import { FALLBACK_SUBSCRIPTION_USAGE } from '@/lib/subscription/mock-subscription'

interface UsageOverviewProps {
  onUpgrade?: () => void
  refreshKey?: number
  checkoutAllowed?: boolean
}

export function UsageOverview({ onUpgrade, refreshKey, checkoutAllowed = false }: UsageOverviewProps) {
  const [usage, setUsage] = useState<SubscriptionUsage>(FALLBACK_SUBSCRIPTION_USAGE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasOverLimit, setHasOverLimit] = useState(false)
  const [restrictedTotal, setRestrictedTotal] = useState(0)

  const loadUsage = async () => {
    setLoading(true)
    setError(null)
    try {
      const usageRes = await getSubscriptionUsage()

      const isOver =
        usageRes.http_monitors.over_limit ||
        usageRes.heartbeat_monitors.over_limit ||
        usageRes.status_pages.over_limit

      const totalRestricted =
        (usageRes.http_monitors.restricted_count || 0) +
        (usageRes.heartbeat_monitors.restricted_count || 0) +
        (usageRes.status_pages.restricted_count || 0)

      setHasOverLimit(isOver && totalRestricted === 0)
      setRestrictedTotal(totalRestricted)

      setUsage({
        httpMonitors: {
          used: usageRes.http_monitors.used,
          limit: usageRes.http_monitors.limit,
          label: 'HTTP Monitors',
          unit: 'monitors',
          activeCount: usageRes.http_monitors.active_count,
          restrictedCount: usageRes.http_monitors.restricted_count,
        },
        heartbeatMonitors: {
          used: usageRes.heartbeat_monitors.used,
          limit: usageRes.heartbeat_monitors.limit,
          label: 'Heartbeat Monitors',
          unit: 'monitors',
          activeCount: usageRes.heartbeat_monitors.active_count,
          restrictedCount: usageRes.heartbeat_monitors.restricted_count,
        },
        statusPages: {
          used: usageRes.status_pages.used,
          limit: usageRes.status_pages.limit,
          label: 'Public Status Pages',
          unit: 'pages',
          activeCount: usageRes.status_pages.active_count,
          restrictedCount: usageRes.status_pages.restricted_count,
        },
        isRealData: true,
      })
    } catch (err) {
      setError('Unable to load subscription usage from backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsage()
  }, [refreshKey])

  const items = [
    {
      key: 'http',
      icon: Activity,
      data: usage.httpMonitors,
    },
    {
      key: 'heartbeat',
      icon: Heart,
      data: usage.heartbeatMonitors,
    },
    {
      key: 'status',
      icon: Globe,
      data: usage.statusPages,
    },
  ]

  return (
    <section className="border border-[var(--line-bright)] bg-[var(--panel)] p-5 md:p-6 rounded-[var(--radius)]">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <span className="font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase block mb-1">
            CAPACITY ALLOCATION
          </span>
          <h4 className="text-sm font-medium text-[var(--text)] m-0">
            Usage Overview
          </h4>
        </div>
        <div className="flex items-center gap-2">
          {usage.isRealData && !loading && (
            <span className="font-mono text-[10px] text-[var(--muted)] hidden sm:inline">
              Live account counts
            </span>
          )}
          <button
            type="button"
            onClick={loadUsage}
            disabled={loading}
            className="p-1.5 rounded text-[var(--muted)] hover:text-[var(--text)] transition-colors border-0 bg-transparent"
            title="Refresh usage statistics"
            aria-label="Refresh usage statistics"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {restrictedTotal > 0 && (
        <div className="mb-5 flex items-start gap-2.5 p-3 rounded-[var(--radius)] border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200">
          <AlertTriangle size={15} className="shrink-0 mt-0.5 text-amber-400" />
          <div>
            <span className="font-medium block mb-0.5 text-amber-300">Resources Restricted by Plan Limits</span>
            <p className="text-[11px] text-[var(--muted)] m-0 leading-relaxed">
              Your Pro subscription has expired and your account has reverted to Free tier limits. No resources or historical metrics have been deleted. Eligible resources (oldest first: 3 HTTP, 1 Heartbeat, 1 Status Page) remain active. Remaining resources are safely restricted without false downtime alerts. Reactivate Pro anytime to restore full automated monitoring.
            </p>
          </div>
        </div>
      )}

      {hasOverLimit && (
        <div className="mb-5 flex items-start gap-2.5 p-3 rounded-[var(--radius)] border border-[#552b35] bg-[#1d1215] text-xs text-[var(--red)]">
          <AlertTriangle size={15} className="shrink-0 mt-0.5 text-[var(--red)]" />
          <div>
            <span className="font-medium block mb-0.5">Grandfathered Quota Notice</span>
            <p className="text-[11px] text-[var(--muted)] m-0 leading-relaxed">
              Your account currently exceeds the standard plan quota. All existing monitors and status pages continue running normally without interruption. Creating additional resources is restricted until your active count aligns with plan limits or you upgrade to Pro.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {items.map(({ key, icon: Icon, data }) => {
          const percentage = data.limit > 0 ? Math.min(100, Math.round((data.used / data.limit) * 100)) : 0
          const isOver = data.used > data.limit
          const hasRestricted = Boolean(data.restrictedCount && data.restrictedCount > 0)
          const isAtLimit = data.used === data.limit
          const isWarning = !isAtLimit && !isOver && percentage >= 70

          let stateLabel = 'Available'
          let stateBadgeClass = 'border-[var(--line-bright)] text-[var(--muted)]'
          let barColor = 'bg-[var(--cyan)]'

          if (hasRestricted) {
            stateLabel = 'Restricted'
            stateBadgeClass = 'border-amber-500/40 text-amber-300 bg-amber-500/10'
            barColor = 'bg-amber-400'
          } else if (isOver) {
            stateLabel = 'Over Quota'
            stateBadgeClass = 'border-[#752626] text-[var(--red)] bg-[#2a1313]'
            barColor = 'bg-[var(--red)]'
          } else if (isAtLimit) {
            stateLabel = 'At Limit'
            stateBadgeClass = 'border-[#552b35] text-[var(--red)] bg-[#1d1215]'
            barColor = 'bg-[var(--red)]'
          } else if (isWarning) {
            stateLabel = 'Near Limit'
            stateBadgeClass = 'border-[#523e1b] text-[var(--amber)] bg-[#1a160d]'
            barColor = 'bg-[var(--amber)]'
          }

          return (
            <div
              key={key}
              className="p-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-[var(--text)] text-xs font-medium">
                    <Icon size={14} className="text-[var(--cyan)]" />
                    <span>{data.label}</span>
                  </div>
                  <span
                    className={`font-mono text-[9px] px-1.5 py-0.5 rounded-[2px] border ${stateBadgeClass}`}
                  >
                    {stateLabel}
                  </span>
                </div>

                <div className="flex items-baseline justify-between mb-2">
                  <span className="font-mono text-xl font-medium text-[var(--text)]">
                    {loading ? (
                      <span className="inline-block w-8 h-5 bg-[var(--line)] animate-pulse rounded" />
                    ) : (
                      data.used
                    )}
                    <span className="text-xs text-[var(--muted)] font-normal ml-1">
                      / {data.limit} {data.unit}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-[var(--muted)]">
                    {loading ? '—' : `${percentage}%`}
                  </span>
                </div>

                {/* Accessible Progress Bar */}
                <div
                  className="w-full h-1.5 bg-[var(--line)] rounded-full overflow-hidden"
                  role="progressbar"
                  aria-valuenow={percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${data.label} usage: ${data.used} of ${data.limit}`}
                >
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${barColor}`}
                    style={{ width: `${loading ? 0 : percentage}%` }}
                  />
                </div>

                {hasRestricted && !loading && (
                  <div className="mt-2 text-[10px] font-mono text-amber-300/80 flex items-center justify-between">
                    <span>{data.activeCount ?? data.limit} Active</span>
                    <span>{data.restrictedCount} Restricted</span>
                  </div>
                )}
              </div>

              {isAtLimit && onUpgrade && checkoutAllowed && (
                <div className="mt-3 pt-2.5 border-t border-[var(--line)] flex items-center justify-between text-[11px]">
                  <span className="text-[var(--muted)]">Need more?</span>
                  <button
                    type="button"
                    onClick={onUpgrade}
                    className="font-mono text-[var(--cyan)] hover:underline bg-transparent border-0 p-0 text-[11px]"
                  >
                    Upgrade for +{key === 'http' ? '17' : key === 'heartbeat' ? '19' : '4'} &rarr;
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
