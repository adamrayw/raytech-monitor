'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Check, Clock, ShieldCheck, Sparkles, X } from 'lucide-react'
import { FREE_PLAN, PRO_PLAN } from '@/lib/subscription/plans'
import { getApiBaseUrl, type User } from '@/lib/api'

interface PricingSectionProps {
  user: User | null
}

export function PricingSection({ user }: PricingSectionProps) {
  const router = useRouter()
  const [showProNotice, setShowProNotice] = useState(false)

  const handleFreeAction = () => {
    if (user) {
      router.push('/app')
    } else {
      window.location.href = `${getApiBaseUrl()}/auth/google/login`
    }
  }

  return (
    <section id="pricing" className="scroll-mt-20 py-20 px-5 sm:px-8 border-t border-[var(--line)]">
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block mb-2">
            SIMPLE PRICING
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] mb-3">
            Start free. Scale when you need more.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Simple plans for personal projects and growing services. No hidden limits.
          </p>
        </div>

        {/* 2-Column Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Free Card */}
          <div className="flex flex-col justify-between p-7 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)]">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-medium text-[var(--text)] m-0">
                  {FREE_PLAN.name}
                </h3>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] text-[var(--muted)]">
                  FREE TIER
                </span>
              </div>
              <p className="text-xs text-[var(--muted)] m-0 mb-6 min-h-[34px]">
                {FREE_PLAN.description}
              </p>

              <div className="flex items-baseline gap-1.5 pb-6 mb-6 border-b border-[var(--line)]">
                <span className="font-mono text-3xl font-medium text-[var(--text)]">
                  {FREE_PLAN.priceDisplay}
                </span>
                <span className="font-mono text-xs text-[var(--muted)]">
                  / month
                </span>
              </div>

              <div className="mb-8">
                <span className="block font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase mb-3">
                  INCLUDED FEATURES
                </span>
                <ul className="space-y-2.5 p-0 m-0 list-none text-xs">
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>3 HTTP monitors</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>5-minute checks</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>1 Heartbeat monitor</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>1 Public Status Page</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>Basic incident history</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>In-app notifications</span>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={handleFreeAction}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-[var(--radius)] font-mono text-xs font-medium text-[var(--text)] border border-[var(--line-bright)] hover:border-[var(--line)] bg-[var(--panel-2)] hover:bg-[#151c20] transition-colors cursor-pointer"
              >
                <span>{user ? 'Open Dashboard' : 'Start for Free'}</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>

          {/* Pro Card */}
          <div className="relative flex flex-col justify-between p-7 rounded-[var(--radius)] border border-[var(--cyan)]/40 bg-[#0c1417] shadow-xl shadow-black/50">
            {/* Recommended Tag */}
            <div className="absolute -top-3 right-6">
              <span className="inline-flex items-center gap-1 font-mono text-[9px] tracking-widest px-2.5 py-0.5 rounded-[2px] bg-[var(--bg)] border border-[var(--cyan)] text-[var(--cyan)] uppercase">
                <Sparkles size={10} />
                RECOMMENDED
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-medium text-[var(--text)] m-0">
                  {PRO_PLAN.name}
                </h3>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-[2px] bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)]">
                  PRODUCTION
                </span>
              </div>
              <p className="text-xs text-[var(--muted)] m-0 mb-6 min-h-[34px]">
                {PRO_PLAN.description}
              </p>

              <div className="flex items-baseline gap-1.5 pb-6 mb-6 border-b border-[var(--line)]">
                <span className="font-mono text-3xl font-medium text-[var(--text)]">
                  {PRO_PLAN.priceDisplay}
                </span>
                <span className="font-mono text-xs text-[var(--muted)]">
                  / month
                </span>
              </div>

              <div className="mb-8">
                <span className="block font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase mb-3">
                  EVERYTHING IN FREE, PLUS
                </span>
                <ul className="space-y-2.5 p-0 m-0 list-none text-xs">
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span>20 HTTP monitors</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span>1-minute check intervals</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span>20 Heartbeat monitors</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span>5 Public Status Pages</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span>SSL certificate monitoring</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span>Email alerts &amp; recovery notices</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--muted)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>90-day incident history (planned)</span>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowProNotice(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-[var(--radius)] font-mono text-xs font-medium text-[var(--cyan)] border border-[var(--cyan)]/50 bg-[var(--cyan)]/10 hover:bg-[var(--cyan)]/20 transition-colors cursor-pointer"
              >
                <span>Pro — Coming Soon</span>
                <Clock size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Microcopy Below Pricing */}
        <p className="text-center font-mono text-[11px] text-[var(--faint)] mt-8">
          Self-serve billing infrastructure is currently under active preparation. All existing features remain accessible during the free beta period.
        </p>
      </div>

      {/* Pro Coming Soon Modal */}
      {showProNotice && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowProNotice(false)
          }}
        >
          <div className="modal max-w-md p-6 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[#0f1417] shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[var(--cyan)]" />
                <h4 className="text-base font-medium text-[var(--text)] m-0">
                  Pro Plan — Coming Soon
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowProNotice(false)}
                className="text-[var(--muted)] hover:text-[var(--text)] bg-transparent border-0 p-1 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-[var(--muted)] leading-relaxed mb-4">
              Automated subscription billing, payment gateways, and Pro plan upgrades are currently in final development.
            </p>

            <div className="p-3.5 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 text-xs text-[var(--text)] space-y-1.5 mb-5">
              <div className="font-mono text-[11px] text-[var(--cyan)] font-medium">
                Pro Tier Target: Rp49.000 / month
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                Includes 20 HTTP monitors, 1-minute intervals, 20 heartbeats, SSL tracking, and email alerts.
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowProNotice(false)}
                className="px-4 py-2 rounded-[var(--radius)] text-xs text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line-bright)] bg-transparent"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowProNotice(false)
                  handleFreeAction()
                }}
                className="px-4 py-2 rounded-[var(--radius)] text-xs font-mono font-medium text-[var(--bg)] bg-[var(--cyan)] border-0 cursor-pointer"
              >
                Start for Free Now
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
