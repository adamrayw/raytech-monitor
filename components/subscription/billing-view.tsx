'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CreditCard, Sliders } from 'lucide-react'
import { User } from '@/lib/api'
import { FREE_PLAN, PRO_PLAN } from '@/lib/subscription/plans'
import { DEFAULT_BILLING_SUMMARY } from '@/lib/subscription/mock-subscription'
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

  const handleOpenUpgrade = () => {
    setIsUpgradeOpen(true)
  }

  const handleWaitlistNotified = () => {
    onShowToast('Thank you for your interest! We will notify you once Pro billing is live.')
  }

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

      {/* Section A: Current Plan */}
      <CurrentPlan plan={FREE_PLAN} onUpgrade={handleOpenUpgrade} />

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
            isCurrent={true}
            onUpgrade={handleOpenUpgrade}
          />
          <PricingCard
            plan={PRO_PLAN}
            isCurrent={false}
            onUpgrade={handleOpenUpgrade}
          />
        </div>
      </section>

      {/* Section D: Feature Comparison Table */}
      <PlanComparison />

      {/* Section E: Billing Information */}
      <BillingInformation summary={DEFAULT_BILLING_SUMMARY} />

      {/* Upgrade Modal */}
      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        onNotifyWaitlist={handleWaitlistNotified}
      />
    </div>
  )
}
