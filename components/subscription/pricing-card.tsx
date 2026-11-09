'use client'

import React from 'react'
import { ArrowUpRight, Check, Sparkles } from 'lucide-react'
import { SubscriptionPlan } from '@/lib/subscription/types'

interface PricingCardProps {
  plan: SubscriptionPlan
  isCurrent?: boolean
  isUserOnHigherPlan?: boolean
  onUpgrade?: () => void
  checkoutAllowed?: boolean
}

export function PricingCard({ plan, isCurrent = false, isUserOnHigherPlan = false, onUpgrade, checkoutAllowed = false }: PricingCardProps) {
  const isPro = plan.id === 'pro'

  return (
    <div
      className={`relative flex flex-col justify-between p-6 rounded-[var(--radius)] transition-all ${
        isPro
          ? 'border border-[var(--cyan)]/40 bg-[#0c1417] shadow-lg shadow-black/40'
          : 'border border-[var(--line-bright)] bg-[var(--panel)]'
      }`}
    >
      {/* Recommended Tag */}
      {isPro && (
        <div className="absolute -top-3 right-6">
          <span className="inline-flex items-center gap-1 font-mono text-[9px] tracking-widest px-2.5 py-0.5 rounded-[2px] bg-[var(--bg)] border border-[var(--cyan)] text-[var(--cyan)] uppercase">
            <Sparkles size={10} />
            RECOMMENDED
          </span>
        </div>
      )}

      <div>
        {/* Plan Header */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="text-xl font-medium text-[var(--text)] m-0">
            {plan.name}
          </h3>
          {isCurrent && (
            <span className="font-mono text-[10px] px-2 py-0.5 rounded-[2px] border border-[var(--line-bright)] bg-[var(--panel-2)] text-[var(--muted)]">
              CURRENT
            </span>
          )}
        </div>

        <p className="text-xs text-[var(--muted)] m-0 mb-5 min-h-[36px]">
          {plan.description}
        </p>

        {/* Pricing */}
        <div className="flex items-baseline gap-1.5 pb-6 mb-6 border-b border-[var(--line)]">
          <span className="font-mono text-3xl font-medium text-[var(--text)]">
            {plan.priceDisplay}
          </span>
          <span className="font-mono text-xs text-[var(--muted)]">
            {plan.billingPeriod}
          </span>
        </div>

        {/* Feature List */}
        <div className="mb-8">
          <span className="block font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase mb-3.5">
            INCLUDED FEATURES
          </span>
          <ul className="space-y-2.5 p-0 m-0 list-none text-xs">
            {plan.features.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-[var(--text)]">
                <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                  <Check
                    size={11}
                    className={isPro ? 'text-[var(--cyan)]' : 'text-[var(--muted)]'}
                  />
                </span>
                <span className="text-[13px] leading-tight text-[var(--text)]/90">
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Action Button */}
      <div>
        {isCurrent ? (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="w-full py-2.5 px-4 rounded-[var(--radius)] font-mono text-xs text-[var(--muted)] border border-[var(--line-bright)] bg-[var(--panel-2)]/50 cursor-default opacity-80"
          >
            Current Plan
          </button>
        ) : isUserOnHigherPlan ? (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="w-full py-2.5 px-4 rounded-[var(--radius)] font-mono text-xs text-[var(--muted)] border border-[var(--line-bright)] bg-[var(--panel-2)]/50 cursor-default opacity-50"
          >
            —
          </button>
        ) : (
          <button
            type="button"
            onClick={onUpgrade}
            disabled={!checkoutAllowed}
            className="min-h-11 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-[var(--radius)] font-mono text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] transition-colors border-0 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>{checkoutAllowed ? 'Upgrade to Pro' : 'Checkout unavailable'}</span>
            <ArrowUpRight size={14} />
          </button>
        )}
      </div>
    </div>
  )
}
