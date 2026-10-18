'use client'

import React from 'react'
import {
  Activity,
  BellRing,
  ChartNoAxesCombined,
  Globe,
  HeartPulse,
  PanelsTopLeft,
  ShieldCheck,
} from 'lucide-react'

export function Features() {
  const featureList = [
    {
      icon: Activity,
      title: 'HTTP & API Monitoring',
      description:
        'Automatically check your websites and API endpoints and detect availability issues in real time.',
      badge: 'Up to 1m checks',
    },
    {
      icon: ShieldCheck,
      title: 'SSL Certificate Monitoring',
      description:
        'Track certificate validity and expiration so renewal deadlines and configuration errors never go unnoticed.',
      badge: 'Expiry alerts',
    },
    {
      icon: HeartPulse,
      title: 'Heartbeat Monitoring',
      description:
        'Know when scheduled cron jobs, backups, and background workers fail to check in within their expected grace period.',
      badge: 'Cron pings',
    },
    {
      icon: BellRing,
      title: 'Instant Alerts',
      description:
        'Get notified immediately when services degrade or recover, with in-app activity feeds and transactional email alerts.',
      badge: 'Zero noise',
    },
    {
      icon: PanelsTopLeft,
      title: 'Public Status Pages',
      description:
        'Share service availability and incident updates transparently through a dedicated public status page for your users.',
      badge: 'Custom slug',
    },
    {
      icon: ChartNoAxesCombined,
      title: 'Uptime & Performance Metrics',
      description:
        'Understand availability percentages, response latency trends, and inspect historical monitoring events.',
      badge: 'Interactive graphs',
    },
  ]

  return (
    <section id="features" className="scroll-mt-20 py-20 px-5 sm:px-8 border-t border-[var(--line)]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block mb-2">
            CAPABILITIES
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] mb-3">
            Everything you need to stay online.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Essential tools to detect problems, monitor availability, and communicate service health across all your production components.
          </p>
        </div>

        {/* 6-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featureList.map((item, idx) => {
            const Icon = item.icon
            return (
              <div
                key={idx}
                className="group p-6 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)] hover:border-[var(--line)] hover:bg-[#0f1418] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-9 h-9 rounded-[2px] bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)] grid place-items-center group-hover:scale-105 transition-transform">
                      <Icon size={18} />
                    </div>
                    <span className="font-mono text-[9px] px-2 py-0.5 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] text-[var(--muted)]">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-medium text-[var(--text)] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed m-0">
                    {item.description}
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
