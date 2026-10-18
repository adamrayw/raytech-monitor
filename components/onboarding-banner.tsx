'use client'

import React, { useState, useEffect } from 'react'
import { Sparkles, ArrowRight, X } from 'lucide-react'
import type { User } from '@/lib/api'

interface OnboardingBannerProps {
  user: User
  onStartCreate: () => void
}

export function OnboardingBanner({ user, onStartCreate }: OnboardingBannerProps) {
  const [dismissed, setDismissed] = useState(true)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isDismissed = localStorage.getItem('raytech_onboarding_dismissed') === 'true'
      setDismissed(isDismissed)
    }
  }, [])

  if (dismissed) return null

  const handleDismiss = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('raytech_onboarding_dismissed', 'true')
    }
    setDismissed(true)
  }

  const firstName = user.name ? user.name.split(' ')[0] : 'there'

  return (
    <section
      aria-label="Panduan Memulai Cepat"
      className="mb-8 p-6 rounded-[var(--radius)] border border-[var(--cyan)]/30 bg-[#0b1317] relative overflow-hidden shadow-xl shadow-black/40"
    >
      {/* Background Accent Glow */}
      <div className="absolute top-0 right-0 w-80 h-40 bg-[var(--cyan)]/[0.04] blur-2xl pointer-events-none -z-0" />

      {/* Dismiss Button */}
      <button
        type="button"
        onClick={handleDismiss}
        className="absolute top-4 right-4 text-[var(--muted)] hover:text-[var(--text)] bg-transparent border-0 p-1 cursor-pointer transition-colors"
        aria-label="Tutup panduan selamat datang"
        title="Tutup panduan"
      >
        <X size={16} />
      </button>

      {/* Header */}
      <div className="relative z-10 max-w-2xl mb-6">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)] font-mono text-[10px] tracking-widest uppercase mb-2">
          <Sparkles size={11} />
          <span>SELAMAT DATANG DI RAYTECH MONITOR</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-medium text-[var(--text)] tracking-tight m-0 mb-1.5">
          Halo, {firstName}! Mulai pantau layanan pertama Anda.
        </h3>
        <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
          Hanya perlu 60 detik untuk mendaftarkan endpoint web atau API. Dapatkan visibilitas status waktu nyata dan riwayat ketersediaan tanpa konfigurasi rumit.
        </p>
      </div>

      {/* 3 Simple Setup Steps */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        <div className="p-3.5 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/70 text-xs">
          <div className="flex items-center gap-2 mb-1.5 text-[var(--cyan)]">
            <span className="w-5 h-5 rounded-full bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 font-mono text-[10px] grid place-items-center font-bold">
              1
            </span>
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text)]">
              Masukkan URL
            </span>
          </div>
          <p className="text-[11px] text-[var(--muted)] m-0 leading-relaxed">
            Ketik URL website atau REST API publik Anda (contoh: <code>https://api.domainanda.com</code>).
          </p>
        </div>

        <div className="p-3.5 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/70 text-xs">
          <div className="flex items-center gap-2 mb-1.5 text-[var(--cyan)]">
            <span className="w-5 h-5 rounded-full bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 font-mono text-[10px] grid place-items-center font-bold">
              2
            </span>
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text)]">
              Pilih Interval
            </span>
          </div>
          <p className="text-[11px] text-[var(--muted)] m-0 leading-relaxed">
            Paket Free mencakup pemeriksaan otomatis setiap 5 menit (atau 1 menit pada paket Pro).
          </p>
        </div>

        <div className="p-3.5 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/70 text-xs">
          <div className="flex items-center gap-2 mb-1.5 text-[var(--cyan)]">
            <span className="w-5 h-5 rounded-full bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 font-mono text-[10px] grid place-items-center font-bold">
              3
            </span>
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text)]">
              Verifikasi Instan
            </span>
          </div>
          <p className="text-[11px] text-[var(--muted)] m-0 leading-relaxed">
            Pemeriksaan awal langsung dijalankan saat disimpan untuk memastikan endpoint dapat dijangkau.
          </p>
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="relative z-10 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onStartCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[var(--radius)] font-mono text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] transition-colors border-0 cursor-pointer shadow-md shadow-[var(--cyan)]/10"
        >
          <span>Buat Monitor Pertama Sekarang</span>
          <ArrowRight size={13} />
        </button>

        <button
          type="button"
          onClick={handleDismiss}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[var(--radius)] font-mono text-xs text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line-bright)] hover:border-[var(--line)] bg-transparent transition-colors cursor-pointer"
        >
          <span>Lewati Panduan</span>
        </button>
      </div>
    </section>
  )
}
