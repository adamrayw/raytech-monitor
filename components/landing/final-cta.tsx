'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { getApiBaseUrl, type User } from '@/lib/api'

interface FinalCTAProps {
  user: User | null
}

export function FinalCTA({ user }: FinalCTAProps) {
  const router = useRouter()

  const handleAction = () => {
    if (user) {
      router.push('/app')
    } else {
      window.location.href = `${getApiBaseUrl()}/auth/google/login`
    }
  }

  return (
    <section className="py-20 px-5 sm:px-8 border-t border-[var(--line)] bg-gradient-to-b from-[#090b0d] via-[#0b1013] to-[#090b0d] text-center">
      <div className="max-w-2xl mx-auto">
        <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block mb-3">
          MULAI HARI INI
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-[var(--text)] mb-4 leading-tight">
          Ketahui status layanan.
          <br />
          <span className="text-[var(--cyan)]">Tetap pegang kendali.</span>
        </h2>
        <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed mb-8 max-w-lg mx-auto">
          Pantau website, API, dan background service sesuai interval pemeriksaan paket Anda.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleAction}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[var(--radius)] text-xs sm:text-sm font-medium text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] transition-all border-0 shadow-lg shadow-[var(--cyan)]/10 cursor-pointer"
          >
            <span>{user ? 'Buka Dasbor' : 'Mulai Monitoring Gratis'}</span>
            <ArrowRight size={15} />
          </button>

          <a
            href="#features"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[var(--radius)] text-xs sm:text-sm font-mono text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line-bright)] hover:border-[var(--line)] bg-[var(--panel-2)]/60 transition-colors no-underline"
          >
            <span>Lihat Fitur</span>
          </a>
        </div>

        <div className="flex items-center justify-center gap-2 mt-5 text-[11px] font-mono text-[var(--faint)]">
          <ShieldCheck size={13} className="text-[var(--muted)]" />
          <span>Tanpa kartu kredit &middot; Paket gratis selamanya &middot; Masuk instan dengan Google</span>
        </div>
      </div>
    </section>
  )
}
