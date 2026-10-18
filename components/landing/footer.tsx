'use client'

import React from 'react'
import Link from 'next/link'
import { Activity } from 'lucide-react'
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
          <div className="flex items-center gap-2 mb-2">
            <div className="w-5 h-5 rounded-[2px] bg-[var(--cyan)] text-[var(--bg)] grid place-items-center">
              <Activity size={12} />
            </div>
            <strong className="font-mono text-xs tracking-wider text-[var(--text)]">
              RAYTECH / MONITOR
            </strong>
          </div>
          <p className="text-[11px] text-[var(--faint)] m-0">
            Simple, reliable monitoring for modern applications and services.
          </p>
        </div>

        {/* Links */}
        <div className="flex flex-wrap items-center gap-6 font-mono text-[11px]">
          <a
            href="#features"
            className="text-[var(--muted)] hover:text-[var(--text)] transition-colors no-underline"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="text-[var(--muted)] hover:text-[var(--text)] transition-colors no-underline"
          >
            How It Works
          </a>
          <a
            href="#pricing"
            className="text-[var(--muted)] hover:text-[var(--text)] transition-colors no-underline"
          >
            Pricing
          </a>
          <Link
            href="/status/raytech-operational"
            className="text-[var(--muted)] hover:text-[var(--cyan)] transition-colors no-underline"
          >
            Status Page Demo
          </Link>
          <button
            type="button"
            onClick={handleAuth}
            className="text-[var(--muted)] hover:text-[var(--text)] transition-colors bg-transparent border-0 p-0 font-mono text-[11px] cursor-pointer"
          >
            {user ? 'Dashboard' : 'Sign In'}
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-8 pt-6 border-t border-[var(--line)] flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-[10px] text-[var(--faint)]">
        <span>&copy; 2026 Raytech Cloud Services. All rights reserved.</span>
        <span>Infrastructure monitoring platform</span>
      </div>
    </footer>
  )
}
