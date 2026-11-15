'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Check, ShieldCheck, Sparkles } from 'lucide-react'
import { COMPARISON_FEATURES, FREE_PLAN, PRO_PLAN } from '@/lib/subscription/plans'
import { getApiBaseUrl, type User } from '@/lib/api'

interface PricingSectionProps {
  user: User | null
}

export function PricingSection({ user }: PricingSectionProps) {
  const router = useRouter()

  const handleFreeAction = () => {
    if (user) {
      router.push('/app')
    } else {
      window.location.href = `${getApiBaseUrl()}/auth/google/login`
    }
  }

  const handleProAction = () => {
    if (user) {
      router.push('/settings/billing')
    } else {
      window.location.href = `${getApiBaseUrl()}/auth/google/login`
    }
  }

  return (
    <section id="pricing" className="scroll-mt-20 py-20 px-5 sm:px-8 border-t border-[var(--line)]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block mb-2">
            PAKET DAN HARGA
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] mb-3">
            Mulai gratis. Naikkan paket saat diperlukan.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Paket Pro berlaku 30 hari dan diperpanjang secara manual. Tidak ada auto-debit.
          </p>
        </div>

        {/* 2-Column Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Free Card */}
          <div className="flex flex-col justify-between p-7 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)]">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-medium text-[var(--text)] m-0">
                  {FREE_PLAN.name}
                </h3>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] text-[var(--muted)]">
                  PAKET GRATIS
                </span>
              </div>
              <p className="text-xs text-[var(--muted)] m-0 mb-6 min-h-[34px]">
                {FREE_PLAN.description}
              </p>

              <div className="flex items-baseline gap-1.5 pb-6 mb-6 border-b border-[var(--line)]">
                <span className="font-mono text-3xl font-medium text-[var(--text)]">
                  {FREE_PLAN.priceDisplay}
                </span>
                <span className="font-mono text-xs text-[var(--muted)]">
                  tanpa batas waktu
                </span>
              </div>

              <div className="mb-8">
                <span className="block font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase mb-3">
                  FITUR YANG TERMASUK
                </span>
                <ul className="space-y-2.5 p-0 m-0 list-none text-xs">
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>3 monitor HTTP</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>Pemeriksaan setiap 5 menit (300 detik)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>1 monitor Heartbeat (cron)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>1 halaman status publik</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>Riwayat insiden dan analitik uptime</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>Email untuk HTTP down dan pulih</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--muted)]" />
                    </span>
                    <span>Notifikasi insiden dalam aplikasi</span>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={handleFreeAction}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-[var(--radius)] font-mono text-xs font-medium text-[var(--text)] border border-[var(--line-bright)] hover:border-[var(--line)] bg-[var(--panel-2)] hover:bg-[#151c20] transition-colors cursor-pointer"
              >
                <span>{user ? 'Buka Dasbor' : 'Mulai Pantau Gratis'}</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>

          {/* Pro Card */}
          <div className="relative flex flex-col justify-between p-7 rounded-[var(--radius)] border border-[var(--cyan)]/40 bg-[#0c1417] shadow-xl shadow-black/50">
            {/* Recommended Tag */}
            <div className="absolute -top-3 right-6">
              <span className="inline-flex items-center gap-1 font-mono text-[9px] tracking-widest px-2.5 py-0.5 rounded-[2px] bg-[var(--bg)] border border-[var(--cyan)] text-[var(--cyan)] uppercase">
                <Sparkles size={10} />
                UNTUK PRODUKSI
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-medium text-[var(--text)] m-0">
                  {PRO_PLAN.name}
                </h3>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-[2px] bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)]">
                  AKSES 30 HARI
                </span>
              </div>
              <p className="text-xs text-[var(--muted)] m-0 mb-6 min-h-[34px]">
                {PRO_PLAN.description}
              </p>

              <div className="flex items-baseline gap-1.5 pb-6 mb-6 border-b border-[var(--line)]">
                <span className="font-mono text-3xl font-medium text-[var(--text)]">
                  {PRO_PLAN.priceDisplay}
                </span>
                <span className="font-mono text-xs text-[var(--muted)]">
                  per 30 hari
                </span>
              </div>

              <div className="mb-8">
                <span className="block font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase mb-3">
                  SEMUA FITUR FREE, DENGAN LIMIT PRO
                </span>
                <ul className="space-y-2.5 p-0 m-0 list-none text-xs">
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span><strong>20 monitor HTTP</strong></span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span><strong>Pemeriksaan setiap 1 menit</strong> (60 detik)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span><strong>20 monitor Heartbeat</strong> untuk cron job</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span><strong>5 halaman status publik</strong></span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span><strong>Pemantauan sertifikat SSL</strong> dan peringatan 14 hari sebelum kedaluwarsa</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--text)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span><strong>Alert email Heartbeat dan SSL</strong>, termasuk test email</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[var(--muted)]">
                    <span className="shrink-0 w-4 h-4 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center mt-0.5">
                      <Check size={11} className="text-[var(--cyan)]" />
                    </span>
                    <span>Analitik uptime, latency, dan riwayat insiden</span>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={handleProAction}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-[var(--radius)] font-mono text-xs font-medium text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] transition-colors cursor-pointer border-0 shadow-lg shadow-[var(--cyan)]/10"
              >
                <span>{user ? 'Beli Pro di Pengaturan Tagihan' : 'Beli Paket Pro'}</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 overflow-x-auto border border-[var(--line-bright)] rounded-[var(--radius)]">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <caption className="p-4 text-left font-medium text-[var(--text)] bg-[var(--panel)] border-b border-[var(--line)]">
              Perbandingan lengkap paket Free dan Pro
            </caption>
            <thead className="bg-[var(--panel-2)] font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
              <tr>
                <th className="p-3">Fitur</th>
                <th className="p-3 w-36">Free</th>
                <th className="p-3 w-36">Pro</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_FEATURES.map((feature) => (
                <tr className="border-t border-[var(--line)]" key={feature.name}>
                  <th className="p-3 font-normal">
                    <span className="block text-[var(--text)]">{feature.name}</span>
                    <span className="block mt-1 text-[10px] leading-relaxed text-[var(--muted)]">{feature.description}</span>
                  </th>
                  <td className="p-3 text-[var(--muted)]">
                    {typeof feature.free === 'boolean' ? (feature.free ? 'Tersedia' : 'Tidak tersedia') : feature.free}
                  </td>
                  <td className="p-3 text-[var(--text)]">
                    {typeof feature.pro === 'boolean' ? (feature.pro ? 'Tersedia' : 'Tidak tersedia') : feature.pro}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Microcopy & Manual Renewal Disclosure */}
        <div className="mt-8 text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--muted)]">
            <ShieldCheck size={14} className="text-[var(--cyan)]" />
            <span>Perpanjangan manual &bull; Tanpa auto-debit &bull; Pembayaran saat Pro masih aktif menambah 30 hari setelah tanggal berakhir saat ini</span>
          </div>
          <p className="font-mono text-[11px] text-[var(--faint)] m-0 leading-relaxed">
            Saat Pro berakhir, akun beralih ke limit Free. Konfigurasi monitor dan riwayat insiden tetap tersimpan. Resource yang melebihi limit Free dijeda berdasarkan urutan pembuatan tertua.
          </p>
          <p className="font-mono text-[11px] text-[var(--muted)] m-0 leading-relaxed">
            Pembayaran Pro menggunakan QRIS melalui QRISGate dan dapat dipindai dari aplikasi pembayaran atau mobile banking yang mendukung QRIS.
          </p>
        </div>
      </div>
    </section>
  )
}
