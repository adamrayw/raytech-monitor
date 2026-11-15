'use client'

import React from 'react'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import { getApiBaseUrl, type User } from '@/lib/api'

interface FooterProps {
  user: User | null
}

export function Footer({ user }: FooterProps) {
  const handleAuth = () => {
    if (user) {
      window.location.href = '/app'
    } else {
      window.location.href = `${getApiBaseUrl()}/auth/google/login`
    }
  }

  return (
    <footer className="border-t border-[var(--line)] bg-[#07090b] text-xs text-[var(--muted)] py-12 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 font-mono text-xs tracking-widest text-[#69737c] mb-2 select-none">
            <span>RAYTECH</span>
            <span className="text-[#3f4a52]">/</span>
            <strong className="font-semibold text-[#eafcff]">MONITOR</strong>
          </div>
          <p className="text-[11px] text-[var(--faint)] m-0">
            Monitoring uptime yang praktis dan andal untuk website, API, dan background service.
          </p>
        </div>

        {/* Links Navigation */}
        <div className="flex flex-wrap items-center gap-6 font-mono text-[11px]">
          <a
            href="#features"
            className="text-[var(--muted)] hover:text-[var(--text)] transition-colors no-underline"
          >
            Fitur
          </a>
          <a
            href="#how-it-works"
            className="text-[var(--muted)] hover:text-[var(--text)] transition-colors no-underline"
          >
            Cara Kerja
          </a>
          <a
            href="#pricing"
            className="text-[var(--muted)] hover:text-[var(--text)] transition-colors no-underline"
          >
            Harga
          </a>
          <a
            href="#faq"
            className="text-[var(--muted)] hover:text-[var(--text)] transition-colors no-underline"
          >
            FAQ
          </a>
          <a
            href="#contact"
            className="text-[var(--muted)] hover:text-[var(--text)] transition-colors no-underline"
          >
            Kontak
          </a>
          <Link
            href="/status/raytech-operational"
            className="text-[var(--muted)] hover:text-[var(--cyan)] transition-colors no-underline"
          >
            Demo Status
          </Link>
          <button
            type="button"
            onClick={handleAuth}
            className="text-[var(--muted)] hover:text-[var(--text)] transition-colors bg-transparent border-0 p-0 font-mono text-[11px] cursor-pointer"
          >
            {user ? 'Dasbor' : 'Masuk'}
          </button>
        </div>
      </div>

      {/* Legal & Trust Secondary Navigation */}
      <div className="max-w-6xl mx-auto mt-8 pt-6 border-t border-[var(--line)] flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px]">
        <div className="flex flex-wrap items-center gap-4 text-[var(--muted)]">
          <Link href="/privacy" className="hover:text-[var(--cyan)] transition-colors no-underline">
            Kebijakan Privasi
          </Link>
          <Link href="/terms" className="hover:text-[var(--cyan)] transition-colors no-underline">
            Syarat &amp; Ketentuan
          </Link>
          <Link href="/refund" className="hover:text-[var(--cyan)] transition-colors no-underline">
            Kebijakan Pengembalian Dana
          </Link>
          <Link href="/contact" className="hover:text-[var(--cyan)] transition-colors no-underline">
            Bantuan &amp; Kontak
          </Link>
          <a
            href="https://raytech.cloud"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-[var(--cyan)] transition-colors no-underline"
          >
            <span>raytech.cloud</span>
            <ExternalLink size={10} />
          </a>
        </div>

        <div className="text-[10px] text-[var(--faint)] text-center sm:text-right">
          <span>&copy; 2026 Raytech Cloud Services &bull; Hak cipta dilindungi.</span>
        </div>
      </div>
    </footer>
  )
}
