'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Activity, ArrowRight, Menu, X } from 'lucide-react'
import { getApiBaseUrl, type User } from '@/lib/api'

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
        <Link href="/" className="flex items-center gap-2.5 text-inherit no-underline">
          <div className="w-7 h-7 rounded-[2px] bg-[var(--cyan)] text-[var(--bg)] grid place-items-center font-bold">
            <Activity size={16} />
          </div>
          <div className="flex flex-col leading-none">
            <strong className="font-mono text-xs tracking-wider text-[var(--text)]">
              RAYTECH /
            </strong>
            <span className="font-mono text-[10px] tracking-widest text-[var(--muted)]">
              MONITOR
            </span>
          </div>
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
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <button
              type="button"
              onClick={() => router.push('/app')}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[var(--radius)] text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] transition-colors border-0"
            >
              <span>Open Dashboard</span>
              <ArrowRight size={13} />
            </button>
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
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  router.push('/app')
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-[var(--radius)] text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] border-0"
              >
                <span>Open Dashboard</span>
                <ArrowRight size={13} />
              </button>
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
