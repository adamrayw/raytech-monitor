'use client'

import React from 'react'
import {
  Activity,
  BellRing,
  ChartNoAxesCombined,
  Globe,
  HeartPulse,
  PanelsTopLeft,
  ShieldCheck,
} from 'lucide-react'

export function Features() {
  const featureList = [
    {
      icon: Activity,
      title: 'Monitoring HTTP & API',
      description:
        'Periksa website dan endpoint API secara berkala untuk mendeteksi gangguan sesuai interval paket.',
      badge: 'Interval hingga 1 menit',
    },
    {
      icon: ShieldCheck,
      title: 'Monitoring Sertifikat SSL',
      description:
        'Pantau validitas dan masa berlaku sertifikat agar tenggat perpanjangan serta kesalahan konfigurasi segera diketahui.',
      badge: 'Alert kedaluwarsa',
    },
    {
      icon: HeartPulse,
      title: 'Monitoring Heartbeat',
      description:
        'Ketahui saat cron job, backup, atau background worker tidak melakukan check-in dalam grace period yang ditentukan.',
      badge: 'Ping cron',
    },
    {
      icon: BellRing,
      title: 'Alert Instan',
      description:
        'Semua paket menerima notifikasi dalam aplikasi dan email untuk HTTP down serta recovery. Pro menambahkan email Heartbeat dan SSL.',
      badge: 'Konfirmasi 2 pemeriksaan',
    },
    {
      icon: PanelsTopLeft,
      title: 'Halaman Status Publik',
      description:
        'Bagikan ketersediaan layanan dan perkembangan insiden secara transparan melalui halaman status publik khusus untuk pengguna Anda.',
      badge: 'Slug kustom',
    },
    {
      icon: ChartNoAxesCombined,
      title: 'Metrik Uptime & Performa',
      description:
        'Tinjau persentase ketersediaan, tren latency respons, dan riwayat event monitoring.',
      badge: 'Grafik interaktif',
    },
  ]

  return (
    <section id="features" className="scroll-mt-20 py-20 px-5 sm:px-8 border-t border-[var(--line)]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block mb-2">
            KAPABILITAS
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] mb-3">
            Pantau layanan dan catat insiden dari satu tempat.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Periksa ketersediaan, lihat riwayat insiden, dan bagikan status layanan untuk komponen produksi Anda.
          </p>
        </div>

        {/* 6-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featureList.map((item, idx) => {
            const Icon = item.icon
            return (
              <div
                key={idx}
                className="group p-6 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)] hover:border-[var(--line)] hover:bg-[#0f1418] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-9 h-9 rounded-[2px] bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)] grid place-items-center group-hover:scale-105 transition-transform">
                      <Icon size={18} />
                    </div>
                    <span className="font-mono text-[9px] px-2 py-0.5 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] text-[var(--muted)]">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-medium text-[var(--text)] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed m-0">
                    {item.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
