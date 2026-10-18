'use client'

import React from 'react'
import { PlusCircle, Radio, BellCheck } from 'lucide-react'

export function HowItWorks() {
  const steps = [
    {
      num: '01',
      icon: PlusCircle,
      title: 'Add your service',
      description:
        'Enter a website or API URL, or create a heartbeat monitor for a background cron job in under a minute.',
    },
    {
      num: '02',
      icon: Radio,
      title: 'We monitor it',
      description:
        'Raytech Monitor continuously tests availability, verifies SSL certificates, and tracks response latency around the clock.',
    },
    {
      num: '03',
      icon: BellCheck,
      title: 'Stay informed',
      description:
        'Review incident root causes, receive instant email notifications on failure, and publish live public status pages.',
    },
  ]

  return (
    <section id="how-it-works" className="scroll-mt-20 py-20 px-5 sm:px-8 border-t border-[var(--line)]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block mb-2">
            WORKFLOW
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] mb-3">
            Monitoring in three simple steps.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Get up and running in minutes without complex agent installations or infrastructure changes.
          </p>
        </div>

        {/* 3-Step Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {steps.map((step, idx) => {
            const Icon = step.icon
            return (
              <div
                key={idx}
                className="relative p-6 sm:p-7 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-6">
                    <span className="font-mono text-2xl font-medium text-[var(--cyan)]">
                      {step.num}
                    </span>
                    <div className="w-8 h-8 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center text-[var(--muted)]">
                      <Icon size={16} />
                    </div>
                  </div>

                  <h3 className="text-base font-medium text-[var(--text)] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed m-0">
                    {step.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
