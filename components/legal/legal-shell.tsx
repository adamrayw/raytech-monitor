'use client'

import React from 'react'
import Link from 'next/link'
import { Activity, ArrowLeft, ArrowUpRight, Sparkles } from 'lucide-react'
import { getApiBaseUrl } from '@/lib/api'

interface LegalShellProps {
  title: string
  subtitle: string
  lastUpdated: string
  badgeText?: string
  children: React.ReactNode
}

export function LegalShell({
  title,
  subtitle,
  lastUpdated,
  badgeText = 'LEGAL & TRUST',
  children,
}: LegalShellProps) {
  const handleAuth = () => {
    window.location.href = `${getApiBaseUrl()}/auth/google/login`
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col selection:bg-[var(--cyan)] selection:text-[var(--bg)] font-sans antialiased">
      {/* Top Header Navigation */}
      <header className="border-b border-[var(--line)] bg-[var(--panel)]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-mono text-[var(--muted)] hover:text-[var(--cyan)] transition-colors no-underline group"
              aria-label="Kembali ke beranda Raytech Monitor"
            >
              <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
              <span>Beranda</span>
            </Link>

            <span className="text-[var(--line-bright)]">/</span>

            <Link
              href="/"
              className="flex items-center gap-2 no-underline text-[var(--text)]"
            >
              <div className="w-5 h-5 rounded-[2px] bg-[var(--cyan)] text-[var(--bg)] grid place-items-center">
                <Activity size={12} />
              </div>
              <strong className="font-mono text-xs tracking-wider text-[var(--text)]">
                RAYTECH / MONITOR
              </strong>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleAuth}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)] font-mono text-xs text-[var(--text)] hover:text-[var(--cyan)] border border-[var(--line-bright)] hover:border-[var(--line)] bg-[var(--panel-2)] transition-colors cursor-pointer"
            >
              <span>Masuk</span>
              <ArrowUpRight size={13} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-5 sm:px-8 py-12 md:py-16">
        {/* Document Header */}
        <header className="mb-10 pb-8 border-b border-[var(--line)]">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border border-[var(--cyan)]/30 bg-[var(--cyan)]/5 text-[var(--cyan)] font-mono text-[10px] tracking-widest uppercase mb-4">
            <Sparkles size={11} />
            <span>{badgeText}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] mb-3">
            {title}
          </h1>

          <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed m-0 max-w-2xl">
            {subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-5 text-xs font-mono text-[var(--faint)]">
            <span>Terakhir diperbarui: {lastUpdated}</span>
            <span>&bull;</span>
            <span>Bahasa: Bahasa Indonesia (Resmi)</span>
          </div>
        </header>

        {/* Legal Body */}
        <article className="prose prose-invert max-w-none text-xs sm:text-sm text-[var(--text)] leading-relaxed space-y-8">
          {children}
        </article>
      </main>

      {/* Bottom Footer */}
      <footer className="border-t border-[var(--line)] bg-[#07090b] text-xs text-[var(--muted)] py-10 px-5 sm:px-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-[var(--text)] transition-colors no-underline">
              Kebijakan Privasi
            </Link>
            <Link href="/terms" className="hover:text-[var(--text)] transition-colors no-underline">
              Syarat &amp; Ketentuan
            </Link>
            <Link href="/refund" className="hover:text-[var(--text)] transition-colors no-underline">
              Kebijakan Refund
            </Link>
            <Link href="/contact" className="hover:text-[var(--text)] transition-colors no-underline">
              Bantuan &amp; Kontak
            </Link>
          </div>
          <span className="text-[var(--faint)]">&copy; 2026 Raytech Cloud Services.</span>
        </div>
      </footer>
    </div>
  )
}

export function OwnerApprovalNotice(_props: {
  item: string
  description?: string
}) {
  return null
}
