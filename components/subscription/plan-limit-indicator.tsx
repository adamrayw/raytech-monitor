'use client'

import React from 'react'
import { AlertCircle, ArrowUpRight, Info } from 'lucide-react'

interface PlanLimitIndicatorProps {
  used: number
  limit: number
  resourceName: string
  onUpgrade?: () => void
  className?: string
}

export function PlanLimitIndicator({
  used,
  limit,
  resourceName,
  onUpgrade,
  className = '',
}: PlanLimitIndicatorProps) {
  const isAtLimit = used >= limit
  const isApproaching = !isAtLimit && limit > 0 && used / limit >= 0.7

  // If well below limit, don't show noisy warnings
  if (!isAtLimit && !isApproaching) {
    return null
  }

  return (
    <div
      role="status"
      className={`border rounded-[2px] p-3 text-xs flex items-center justify-between gap-3 ${
        isAtLimit
          ? 'border-[#552b35] bg-[#1d1215] text-[#fda4af]'
          : 'border-[#523e1b] bg-[#1a160d] text-[#fef08a]'
      } ${className}`}
    >
      <div className="flex items-center gap-2.5">
        {isAtLimit ? (
          <AlertCircle size={15} className="shrink-0 text-[var(--red)]" />
        ) : (
          <Info size={15} className="shrink-0 text-[var(--amber)]" />
        )}
        <div>
          <span className="font-medium">
            {isAtLimit
              ? `You've reached the Free plan ${resourceName} limit (${used}/${limit}).`
              : `Approaching limit: using ${used} of ${limit} ${resourceName}.`}
          </span>
          <span className="block text-[11px] opacity-80 mt-0.5">
            Upgrade to Pro for higher capacity and 1-minute checks.
          </span>
        </div>
      </div>

      {onUpgrade && (
        <button
          type="button"
          onClick={onUpgrade}
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono border border-current rounded-[2px] hover:opacity-90 transition-opacity bg-transparent"
        >
          <span>Upgrade</span>
          <ArrowUpRight size={11} />
        </button>
      )}
    </div>
  )
}
