'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, ExternalLink, Globe, Shield } from 'lucide-react'

export function StatusPageShowcase() {
  return (
    <section className="py-20 px-5 sm:px-8 border-t border-[var(--line)]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block mb-2">
            PUBLIC TRANSPARENCY
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] mb-3">
            Keep your users in the loop.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Share a clear, public view of your service health, availability history, and recent incidents under your own custom URL slug.
          </p>
        </div>

        {/* Status Page Realistic Preview Card */}
        <div className="max-w-4xl mx-auto rounded-[var(--radius)] border border-[var(--line-bright)] bg-[#0b0e11] shadow-2xl overflow-hidden">
          {/* Status Page Header */}
          <div className="p-6 sm:p-8 border-b border-[var(--line)] bg-[var(--panel)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] text-[var(--cyan)] uppercase tracking-widest block mb-1">
                  STATUS.RAYTECH.CLOUD/STATUS/DEMO
                </span>
                <h3 className="text-xl sm:text-2xl font-medium text-[var(--text)] m-0">
                  Raytech Platform Operational Status
                </h3>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius)] bg-[var(--green)]/10 border border-[var(--green)]/30 text-[var(--green)] font-mono text-xs self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-[var(--green)] animate-pulse" />
                <span>All Systems Operational</span>
              </div>
            </div>
          </div>

          {/* Status Page Body */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Component 1 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text)]">
                  Signal Processing API &amp; WebSocket Gateway
                </span>
                <span className="font-mono text-[11px] text-[var(--green)]">
                  Operational &middot; 99.99%
                </span>
              </div>
              {/* 90-day history bar */}
              <div className="flex items-center gap-1 h-5 w-full bg-[var(--panel-2)] p-1 rounded-[2px]">
                {Array.from({ length: 45 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 h-full rounded-[1px] bg-[var(--green)] opacity-90 hover:opacity-100 transition-opacity"
                    title={`Day -${45 - i}: 100% Operational`}
                  />
                ))}
              </div>
            </div>

            {/* Component 2 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text)]">
                  Web Application &amp; Customer Portal
                </span>
                <span className="font-mono text-[11px] text-[var(--green)]">
                  Operational &middot; 99.98%
                </span>
              </div>
              <div className="flex items-center gap-1 h-5 w-full bg-[var(--panel-2)] p-1 rounded-[2px]">
                {Array.from({ length: 45 }).map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 h-full rounded-[1px] ${
                      i === 38 ? 'bg-[var(--amber)]' : 'bg-[var(--green)]'
                    } opacity-90 hover:opacity-100 transition-opacity`}
                    title={
                      i === 38
                        ? 'Day -7: 99.4% (Minor latency spike)'
                        : `Day -${45 - i}: 100% Operational`
                    }
                  />
                ))}
              </div>
            </div>

            {/* Component 3 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text)]">
                  Database &amp; Async Job Queue
                </span>
                <span className="font-mono text-[11px] text-[var(--green)]">
                  Operational &middot; 100.0%
                </span>
              </div>
              <div className="flex items-center gap-1 h-5 w-full bg-[var(--panel-2)] p-1 rounded-[2px]">
                {Array.from({ length: 45 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 h-full rounded-[1px] bg-[var(--green)] opacity-90 hover:opacity-100 transition-opacity"
                    title={`Day -${45 - i}: 100% Operational`}
                  />
                ))}
              </div>
            </div>

            {/* Recent Incidents Box */}
            <div className="pt-4 border-t border-[var(--line)]">
              <span className="font-mono text-[10px] text-[var(--muted)] uppercase tracking-wider block mb-2">
                PAST 30 DAYS INCIDENTS
              </span>
              <div className="p-3.5 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={15} className="text-[var(--green)] shrink-0" />
                  <span className="text-[var(--text)]">
                    All monitored services operated normally with no major outages recorded.
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[var(--muted)] hidden sm:inline">
                  Verified
                </span>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="px-6 py-4 border-t border-[var(--line)] bg-[var(--panel)] flex items-center justify-between">
            <span className="text-xs text-[var(--muted)]">
              Real-time public incident communication
            </span>
            <Link
              href="/status/raytech-operational"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--cyan)] hover:underline no-underline"
            >
              <span>View Live Status Page Demo</span>
              <ExternalLink size={12} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
