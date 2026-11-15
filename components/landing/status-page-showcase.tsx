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
            TRANSPARANSI PUBLIK
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] mb-3">
            Pastikan pengguna selalu mendapat informasi.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Bagikan kondisi layanan, riwayat ketersediaan, dan insiden terbaru secara terbuka melalui slug URL kustom Anda.
          </p>
        </div>

        {/* Status Page Realistic Preview Card */}
        <div className="max-w-4xl mx-auto rounded-[var(--radius)] border border-[var(--line-bright)] bg-[#0b0e11] shadow-2xl overflow-hidden">
          {/* Status Page Header */}
          <div className="p-6 sm:p-8 border-b border-[var(--line)] bg-[var(--panel)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] text-[var(--cyan)] uppercase tracking-widest block mb-1">
                  MONITOR.RAYTECH.CLOUD/STATUS/RAYTECH-OPERATIONAL &middot; CONTOH TAMPILAN, BUKAN DATA OPERASIONAL
                </span>
                <h3 className="text-xl sm:text-2xl font-medium text-[var(--text)] m-0">
                  Status Operasional Platform Raytech
                </h3>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius)] bg-[var(--green)]/10 border border-[var(--green)]/30 text-[var(--green)] font-mono text-xs self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-[var(--green)] animate-pulse" />
                <span>Contoh: Semua Sistem Beroperasi</span>
              </div>
            </div>
          </div>

          {/* Status Page Body */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Component 1 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text)]">
                  API Pemrosesan Sinyal &amp; Gateway WebSocket
                </span>
                <span className="font-mono text-[11px] text-[var(--green)]">
                  Beroperasi &middot; 99,99%
                </span>
              </div>
              {/* 90-day history bar */}
              <div className="flex items-center gap-1 h-5 w-full bg-[var(--panel-2)] p-1 rounded-[2px]">
                {Array.from({ length: 45 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 h-full rounded-[1px] bg-[var(--green)] opacity-90 hover:opacity-100 transition-opacity"
                    title={`${45 - i} hari lalu: 100% Beroperasi`}
                  />
                ))}
              </div>
            </div>

            {/* Component 2 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text)]">
                  Aplikasi Web &amp; Portal Pelanggan
                </span>
                <span className="font-mono text-[11px] text-[var(--green)]">
                  Beroperasi &middot; 99,98%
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
                        ? '7 hari lalu: 99,4% (lonjakan latency ringan)'
                        : `${45 - i} hari lalu: 100% Beroperasi`
                    }
                  />
                ))}
              </div>
            </div>

            {/* Component 3 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text)]">
                  Database &amp; Antrean Async Job
                </span>
                <span className="font-mono text-[11px] text-[var(--green)]">
                  Beroperasi &middot; 100,0%
                </span>
              </div>
              <div className="flex items-center gap-1 h-5 w-full bg-[var(--panel-2)] p-1 rounded-[2px]">
                {Array.from({ length: 45 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 h-full rounded-[1px] bg-[var(--green)] opacity-90 hover:opacity-100 transition-opacity"
                    title={`${45 - i} hari lalu: 100% Beroperasi`}
                  />
                ))}
              </div>
            </div>

            {/* Recent Incidents Box */}
            <div className="pt-4 border-t border-[var(--line)]">
              <span className="font-mono text-[10px] text-[var(--muted)] uppercase tracking-wider block mb-2">
                INSIDEN 30 HARI TERAKHIR
              </span>
              <div className="p-3.5 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={15} className="text-[var(--green)] shrink-0" />
                  <span className="text-[var(--text)]">
                    Contoh tampilan saat seluruh layanan beroperasi normal tanpa gangguan besar.
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[var(--muted)] hidden sm:inline">
                  Contoh
                </span>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="px-6 py-4 border-t border-[var(--line)] bg-[var(--panel)] flex items-center justify-between">
            <span className="text-xs text-[var(--muted)]">
              Komunikasi insiden publik secara real-time
            </span>
            <Link
              href="https://monitor.raytech.cloud/status/raytech-operational"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--cyan)] hover:underline no-underline"
            >
              <span>Buka Demo Halaman Status Aktif</span>
              <ExternalLink size={12} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
