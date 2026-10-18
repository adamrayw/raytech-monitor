'use client'

import React from 'react'
import { Sparkles, ArrowRight } from 'lucide-react'

interface UpgradePromptProps {
  title?: string
  description?: string
  ctaText?: string
  onUpgrade?: () => void
  className?: string
}

export function UpgradePrompt({
  title = 'Need more capacity and faster monitoring?',
  description = 'Unlock up to 20 HTTP monitors, 1-minute check intervals, and SSL certificates with Pro.',
  ctaText = 'View Pro Plan',
  onUpgrade,
  className = '',
}: UpgradePromptProps) {
  return (
    <div
      className={`border border-[var(--line-bright)] bg-gradient-to-r from-[#0d1316] to-[var(--panel)] p-4 rounded-[var(--radius)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="w-7 h-7 rounded-[2px] bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)] grid place-items-center shrink-0 mt-0.5">
          <Sparkles size={14} />
        </div>
        <div>
          <strong className="block text-[var(--text)] font-medium text-[13px]">
            {title}
          </strong>
          <p className="text-[var(--muted)] text-[11px] m-0 mt-0.5 max-w-xl">
            {description}
          </p>
        </div>
      </div>

      {onUpgrade && (
        <button
          type="button"
          onClick={onUpgrade}
          className="self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)] text-[11px] font-mono border border-[var(--cyan)] text-[var(--cyan)] hover:bg-[var(--cyan)]/10 transition-colors"
        >
          <span>{ctaText}</span>
          <ArrowRight size={12} />
        </button>
      )}
    </div>
  )
}
