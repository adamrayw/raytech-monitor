'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, LogOut, Menu, X } from 'lucide-react'
import { getApiBaseUrl, logout as apiLogout, type User } from '@/lib/api'

interface NavbarProps {
  user: User | null
}

export function Navbar({ user }: NavbarProps) {
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleAuthAction = () => {
    if (user) {
      router.push('/app')
    } else {
      window.location.href = `${getApiBaseUrl()}/auth/google/login`
    }
  }

  const handleLogout = async () => {
    try {
      await apiLogout()
    } catch {
      // Continue even if network error
    }
    window.location.reload()
  }

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#contact' },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--line)] bg-[#090b0d]/85 backdrop-blur-md transition-all">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 font-mono text-xs tracking-widest text-[#69737c] no-underline select-none"
        >
          <span>RAYTECH</span>
          <span className="text-[#3f4a52]">/</span>
          <strong className="font-semibold text-[#eafcff]">MONITOR</strong>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-mono">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[var(--muted)] hover:text-[var(--text)] transition-colors no-underline"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop Auth CTAs */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => router.push('/app')}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[var(--radius)] text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] transition-colors border-0 cursor-pointer"
              >
                <span>Dashboard</span>
                <ArrowRight size={13} />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)] text-xs font-mono text-[var(--muted)] hover:text-[#f87171] border border-[var(--line-bright)] hover:border-[#f87171]/40 bg-transparent transition-colors cursor-pointer"
                title="Log out of Raytech Monitor"
              >
                <LogOut size={13} />
                <span>Log out</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleAuthAction}
                className="text-xs font-mono text-[var(--muted)] hover:text-[var(--text)] transition-colors bg-transparent border-0 cursor-pointer px-2 py-1"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={handleAuthAction}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[var(--radius)] text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] transition-colors border-0"
              >
                <span>Start for Free</span>
                <ArrowRight size={12} />
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          className="md:hidden p-1.5 text-[var(--muted)] hover:text-[var(--text)] bg-transparent border-0 cursor-pointer"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[var(--line)] bg-[#0c1013] px-5 py-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-150">
          <nav className="flex flex-col space-y-2.5 text-xs font-mono">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-[var(--muted)] hover:text-[var(--text)] py-1.5 transition-colors no-underline block"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-3 border-t border-[var(--line)] flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-3 py-2 rounded bg-white/[0.03] border border-[var(--line)]">
                  <p className="text-xs text-[var(--text)] font-medium truncate">{user.name || 'Account'}</p>
                  <p className="text-[10px] text-[var(--muted)] font-mono truncate">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    router.push('/app')
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-[var(--radius)] text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] border-0 cursor-pointer"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    handleLogout()
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-[var(--radius)] text-xs font-mono text-[#f87171] hover:bg-[#f87171]/10 border border-[#f87171]/30 bg-transparent cursor-pointer"
                >
                  <LogOut size={13} />
                  <span>Log out</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    handleAuthAction()
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-[var(--radius)] text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] border-0"
                >
                  <span>Start for Free</span>
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    handleAuthAction()
                  }}
                  className="w-full py-2 px-3 rounded-[var(--radius)] text-xs font-mono text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line-bright)] bg-transparent"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
