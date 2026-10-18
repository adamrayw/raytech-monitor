'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ShieldCheck, Sparkles, Terminal } from 'lucide-react'
import { getApiBaseUrl, type User } from '@/lib/api'

interface HeroProps {
  user: User | null
}

export function Hero({ user }: HeroProps) {
  const router = useRouter()

  const handleStart = () => {
    if (user) {
      router.push('/app')
    } else {
      window.location.href = `${getApiBaseUrl()}/auth/google/login`
    }
  }

  return (
    <section className="relative pt-16 md:pt-24 pb-12 overflow-hidden text-center px-5 sm:px-8">
      {/* Background Technical Grid Pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20 -z-10"
        style={{
          backgroundImage:
            'linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage:
            'radial-gradient(ellipse 60% 50% at 50% 20%, #000 60%, transparent 100%)',
        }}
      />

      {/* Subtle Radial Glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[280px] bg-[var(--cyan)]/[0.04] blur-3xl rounded-full pointer-events-none -z-10"
      />

      <div className="max-w-3xl mx-auto flex flex-col items-center">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] border border-[var(--cyan)]/30 bg-[var(--cyan)]/5 text-[var(--cyan)] font-mono text-[10px] tracking-widest uppercase mb-6">
          <Terminal size={12} />
          <span>WEBSITE &amp; INFRASTRUCTURE MONITORING</span>
        </div>

        {/* Primary Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-[var(--text)] leading-[1.08] mb-5">
          Know when your
          <br />
          <span className="text-[var(--cyan)]">services go down.</span>
        </h1>

        {/* Supporting text */}
        <p className="text-sm sm:text-base text-[var(--muted)] max-w-xl mx-auto leading-relaxed mb-8">
          Monitor websites, APIs, SSL certificates, and background jobs in one place. Detect outages, receive instant alerts, and keep your users informed.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleStart}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[var(--radius)] text-xs sm:text-sm font-medium text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] transition-all border-0 shadow-lg shadow-[var(--cyan)]/10 cursor-pointer"
          >
            <span>{user ? 'Go to Dashboard' : 'Start Monitoring Free'}</span>
            <ArrowRight size={15} />
          </button>

          <a
            href="#pricing"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[var(--radius)] text-xs sm:text-sm font-mono text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line-bright)] hover:border-[var(--line)] bg-[var(--panel-2)]/60 transition-colors no-underline"
          >
            <span>See Pricing</span>
          </a>
        </div>

        {/* Microcopy */}
        <div className="flex items-center gap-2 mt-4 text-[11px] font-mono text-[var(--faint)]">
          <ShieldCheck size={13} className="text-[var(--muted)]" />
          <span>No credit card required &bull; Free tier forever &bull; Quick setup with Google sign-in</span>
        </div>
      </div>
    </section>
  )
}
