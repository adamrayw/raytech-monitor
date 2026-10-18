'use client'

import React from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe,
  HeartPulse,
  Mail,
  ShieldCheck,
  Zap,
} from 'lucide-react'

export function FeatureHighlights() {
  return (
    <section className="py-14 px-5 sm:px-8 max-w-6xl mx-auto space-y-12">
      {/* Highlight 1 — Monitor everything important */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-8 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)]">
        <div className="lg:col-span-5 space-y-4">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block">
            UNIFIED OBSERVABILITY
          </span>
          <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-[var(--text)] m-0">
            One place for the services that matter.
          </h3>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Bring websites, APIs, SSL certificates, and scheduled jobs into a single monitoring workspace. Stop jumping between disparate logging consoles.
          </p>
          <div className="pt-2 flex flex-wrap gap-2 text-xs font-mono text-[var(--muted)]">
            <span className="px-2.5 py-1 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)]">
              &bull; REST APIs
            </span>
            <span className="px-2.5 py-1 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)]">
              &bull; Web Apps
            </span>
            <span className="px-2.5 py-1 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)]">
              &bull; Cron Jobs
            </span>
            <span className="px-2.5 py-1 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)]">
              &bull; SSL / TLS
            </span>
          </div>
        </div>

        {/* Compact UI Preview */}
        <div className="lg:col-span-7 rounded-[var(--radius)] border border-[var(--line)] bg-[#0a0d10] p-4 text-xs space-y-2.5 shadow-xl">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)] text-[10px] font-mono text-[var(--muted)]">
            <span>MONITOR PROTOCOL</span>
            <span>STATUS</span>
          </div>

          <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe size={15} className="text-[var(--cyan)]" />
              <div>
                <strong className="block text-[var(--text)] font-medium">
                  Authentication Gateway (HTTP)
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  Checked every 60 seconds
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[var(--green)] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)]" />
              Healthy
            </span>
          </div>

          <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <HeartPulse size={15} className="text-[#f472b6]" />
              <div>
                <strong className="block text-[var(--text)] font-medium">
                  Nightly Backup Job (Heartbeat)
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  Expected at 02:00 UTC &plusmn; 15m
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[var(--green)] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)]" />
              Checked In
            </span>
          </div>

          <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck size={15} className="text-[var(--cyan)]" />
              <div>
                <strong className="block text-[var(--text)] font-medium">
                  Production SSL Certificate
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  TLS 1.3 &middot; 64 days remaining
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[var(--cyan)] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)]" />
              Valid
            </span>
          </div>
        </div>
      </div>

      {/* Highlight 2 — Detect. Notify. Recover. */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-8 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)]">
        <div className="lg:col-span-7 order-2 lg:order-1 rounded-[var(--radius)] border border-[var(--line)] bg-[#0a0d10] p-4 text-xs space-y-3 shadow-xl">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)] text-[10px] font-mono text-[var(--muted)]">
            <span>INCIDENT LIFECYCLE</span>
            <span>EVENT DURATION</span>
          </div>

          {/* Step 1: Outage Detected */}
          <div className="p-3 rounded-[var(--radius)] border border-[#552b35] bg-[#1d1215] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle size={15} className="text-[var(--red)] shrink-0" />
              <div>
                <strong className="block text-[#fda4af] font-medium">
                  Service Outage Detected (HTTP 502)
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  Raytech Signal API returned Bad Gateway
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[#fda4af]">
              14:02:10 UTC
            </span>
          </div>

          {/* Step 2: Instant Alert Dispatched */}
          <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail size={15} className="text-[var(--cyan)] shrink-0" />
              <div>
                <strong className="block text-[var(--text)] font-medium">
                  Email &amp; In-App Alert Dispatched
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  Sent to devops@raytech.cloud within 2.4 seconds
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[var(--muted)]">
              + 2.4s
            </span>
          </div>

          {/* Step 3: Automatically Resolved */}
          <div className="p-3 rounded-[var(--radius)] border border-[#234533] bg-[#0f2117] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={15} className="text-[var(--green)] shrink-0" />
              <div>
                <strong className="block text-[#86efac] font-medium">
                  Service Fully Recovered (HTTP 200 OK)
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  Outage resolved &middot; Total downtime: 3m 42s
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[var(--green)]">
              14:05:52 UTC
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block">
            ACCURATE ALERTS
          </span>
          <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-[var(--text)] m-0">
            Know when something breaks — and when it recovers.
          </h3>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Track incidents from detection through recovery with a clear event history. Zero-noise reconciliation prevents false alerts when changing settings or pausing monitors.
          </p>
        </div>
      </div>
    </section>
  )
}
