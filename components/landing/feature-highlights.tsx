'use client'

import React from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe,
  HeartPulse,
  Mail,
  ShieldCheck,
  Zap,
} from 'lucide-react'

export function FeatureHighlights() {
  return (
    <section className="py-14 px-5 sm:px-8 max-w-6xl mx-auto space-y-12">
      {/* Highlight 1: Monitor everything important */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-8 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)]">
        <div className="lg:col-span-5 space-y-4">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block">
            OBSERVABILITAS TERPADU
          </span>
          <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-[var(--text)] m-0">
            Satu tempat untuk layanan yang penting.
          </h3>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Satukan website, API, sertifikat SSL, dan scheduled job dalam satu workspace monitoring. Tidak perlu lagi berpindah antar-console logging.
          </p>
          <div className="pt-2 flex flex-wrap gap-2 text-xs font-mono text-[var(--muted)]">
            <span className="px-2.5 py-1 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)]">
              &bull; REST APIs
            </span>
            <span className="px-2.5 py-1 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)]">
              &bull; Aplikasi Web
            </span>
            <span className="px-2.5 py-1 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)]">
              &bull; Cron Jobs
            </span>
            <span className="px-2.5 py-1 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)]">
              &bull; SSL / TLS
            </span>
          </div>
        </div>

        {/* Compact UI Preview */}
        <div className="lg:col-span-7 rounded-[var(--radius)] border border-[var(--line)] bg-[#0a0d10] p-4 text-xs space-y-2.5 shadow-xl">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)] text-[10px] font-mono text-[var(--muted)]">
            <span>PROTOKOL MONITOR</span>
            <span>STATUS</span>
          </div>

          <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe size={15} className="text-[var(--cyan)]" />
              <div>
                <strong className="block text-[var(--text)] font-medium">
                  Gateway Autentikasi (HTTP)
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  Diperiksa setiap 60 detik
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[var(--green)] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)]" />
              Normal
            </span>
          </div>

          <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <HeartPulse size={15} className="text-[#f472b6]" />
              <div>
                <strong className="block text-[var(--text)] font-medium">
                  Backup Malam Hari (Heartbeat)
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  Diharapkan pukul 02.00 UTC &plusmn; 15 menit
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[var(--green)] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)]" />
              Check-in diterima
            </span>
          </div>

          <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck size={15} className="text-[var(--cyan)]" />
              <div>
                <strong className="block text-[var(--text)] font-medium">
                  Sertifikat SSL Production
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  TLS 1.3 &middot; Tersisa 64 hari
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[var(--cyan)] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)]" />
              Valid
            </span>
          </div>
        </div>
      </div>

      {/* Highlight 2: Detect. Notify. Recover. */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-8 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)]">
        <div className="lg:col-span-7 order-2 lg:order-1 rounded-[var(--radius)] border border-[var(--line)] bg-[#0a0d10] p-4 text-xs space-y-3 shadow-xl">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)] text-[10px] font-mono text-[var(--muted)]">
            <span>CONTOH SIKLUS INSIDEN</span>
            <span>DATA ILUSTRATIF</span>
          </div>

          {/* Step 1: Outage Detected */}
          <div className="p-3 rounded-[var(--radius)] border border-[#552b35] bg-[#1d1215] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle size={15} className="text-[var(--red)] shrink-0" />
              <div>
                <strong className="block text-[#fda4af] font-medium">
                  Gangguan Layanan Terdeteksi (HTTP 502)
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  Raytech Signal API mengembalikan Bad Gateway
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[#fda4af]">
              14:02:10 UTC
            </span>
          </div>

          {/* Step 2: Instant Alert Dispatched */}
          <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail size={15} className="text-[var(--cyan)] shrink-0" />
              <div>
                <strong className="block text-[var(--text)] font-medium">
                  Notifikasi Dalam Aplikasi Dibuat
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  Dibuat setelah dua kegagalan berturut-turut
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[var(--muted)]">
              TERKONFIRMASI
            </span>
          </div>

          {/* Step 3: Automatically Resolved */}
          <div className="p-3 rounded-[var(--radius)] border border-[#234533] bg-[#0f2117] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={15} className="text-[var(--green)] shrink-0" />
              <div>
                <strong className="block text-[#86efac] font-medium">
                  Layanan Pulih Sepenuhnya (HTTP 200 OK)
                </strong>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  Gangguan selesai &middot; Total downtime: 3 menit 42 detik
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[var(--green)]">
              14:05:52 UTC
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block">
            ALERT AKURAT
          </span>
          <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-[var(--text)] m-0">
            Catat saat layanan bermasalah dan kembali pulih.
          </h3>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Lacak insiden sejak dua kegagalan mengonfirmasi status down hingga dua pemeriksaan berhasil mengonfirmasi pemulihan. Perubahan pengaturan atau pause menutup insiden melalui rekonsiliasi tanpa membuat notifikasi insiden baru.
          </p>
        </div>
      </div>
    </section>
  )
}
