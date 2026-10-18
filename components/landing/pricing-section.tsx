'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Check, ShieldCheck, Sparkles } from 'lucide-react'
import { FREE_PLAN, PRO_PLAN } from '@/lib/subscription/plans'
import { getApiBaseUrl, type User } from '@/lib/api'

interface PricingSectionProps {
  user: User | null
}

export function PricingSection({ user }: PricingSectionProps) {
  const router = useRouter()

  const handleFreeAction = () => {
    if (user) {
      router.push('/app')
    } else {
      window.location.href = `${getApiBaseUrl()}/auth/google/login`
    }
  }

  const handleProAction = () => {
    if (user) {
      router.push('/settings/billing')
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
            TRANSPARENT PRICING
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] mb-3">
            Start free. Upgrade when you need more.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Simple 30-day access passes with manual renewal. Zero surprise recurring charges.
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
                  / forever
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
                    <span>5-minute checks (300s)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>1 Heartbeat (cron) monitor</span>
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
                    <span>In-app notifications feed</span>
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
                <span>{user ? 'Open Dashboard' : 'Start Monitoring Free'}</span>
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
                  30-DAY PASS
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
                  / 30 days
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
                    <span><strong>20 HTTP monitors</strong></span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span><strong>1-minute check intervals</strong> (60s)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span><strong>20 Heartbeat monitors</strong> for cron jobs</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span><strong>5 Public Status Pages</strong></span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span><strong>SSL certificate monitoring</strong> &amp; 14-day warnings</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span><strong>Instant email alerts</strong> &amp; recovery reports</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--muted)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span>Uptime &amp; latency analytics</span>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={handleProAction}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-[var(--radius)] font-mono text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] transition-colors cursor-pointer border-0 shadow-lg shadow-[var(--cyan)]/10"
              >
                <span>{user ? 'Upgrade in Billing Settings' : 'Get Started with Pro'}</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Microcopy & Manual Renewal Disclosure */}
        <div className="mt-8 text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--muted)]">
            <ShieldCheck size={14} className="text-[var(--cyan)]" />
            <span>Manual 30-day renewal &bull; Zero auto-debits &bull; Unused days accumulate on extension</span>
          </div>
          <p className="font-mono text-[11px] text-[var(--faint)] m-0 leading-relaxed">
            When a Pro pass expires, your account safely transitions to Free limits. All monitors and incident logs remain saved, and Pro can be reactivated at any time.
          </p>
        </div>
      </div>
    </section>
  )
}
