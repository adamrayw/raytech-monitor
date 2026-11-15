'use client'

import React from 'react'
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Globe,
  HeartPulse,
  Lock,
  Server,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'

export function DashboardPreview() {
  return (
    <section className="px-5 sm:px-8 max-w-6xl mx-auto -mt-2 mb-20">
      {/* Outer Shell with Subtle Border & Shadow */}
      <div className="relative rounded-[var(--radius)] border border-[var(--line-bright)] bg-[#0a0d10] shadow-2xl shadow-black/80 overflow-hidden">
        {/* Window Chrome Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--line)] bg-[#0d1114]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f87171]/40 border border-[#f87171]/60" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#fbbf24]/40 border border-[#fbbf24]/60" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#4ade80]/40 border border-[#4ade80]/60" />
            <span className="ml-2 font-mono text-[10px] text-[var(--muted)] hidden sm:inline">
              monitor.raytech.cloud/app
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 font-mono text-[9px] px-2 py-0.5 rounded-[2px] bg-[var(--cyan)]/10 text-[var(--cyan)] border border-[var(--cyan)]/30 tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)] animate-pulse" />
              CONTOH TAMPILAN &middot; BUKAN DATA OPERASIONAL
            </span>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-4 sm:p-6 space-y-6">
          {/* Top Metrics Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60">
              <span className="block font-mono text-[9px] text-[var(--muted)] uppercase tracking-wider">
                STATUS KESELURUHAN
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-2 h-2 rounded-full bg-[var(--green)] animate-pulse" />
                <strong className="text-sm font-medium text-[var(--green)]">
                  Semua Beroperasi
                </strong>
              </div>
            </div>

            <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60">
              <span className="block font-mono text-[9px] text-[var(--muted)] uppercase tracking-wider">
                UPTIME 30 HARI
              </span>
              <strong className="block text-sm font-medium text-[var(--text)] mt-1 font-mono">
                99.98%
              </strong>
            </div>

            <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60">
              <span className="block font-mono text-[9px] text-[var(--muted)] uppercase tracking-wider">
                LATENCY RATA-RATA
              </span>
              <strong className="block text-sm font-medium text-[var(--cyan)] mt-1 font-mono">
                42 ms
              </strong>
            </div>

            <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60">
              <span className="block font-mono text-[9px] text-[var(--muted)] uppercase tracking-wider">
                PEMERIKSAAN AKTIF
              </span>
              <strong className="block text-sm font-medium text-[var(--text)] mt-1 font-mono">
                4 / 4 Normal
              </strong>
            </div>
          </div>

          {/* Latency Graph Card */}
          <div className="p-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel)]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Activity size={14} className="text-[var(--cyan)]" />
                <span className="text-xs font-medium text-[var(--text)]">
                  Tren Latency Respons (24 Jam Terakhir)
                </span>
              </div>
              <span className="font-mono text-[10px] text-[var(--muted)]">
                Min: 34 ms &middot; Maks: 68 ms
              </span>
            </div>

            {/* SVG Latency Sparkline */}
            <div className="w-full h-24 relative overflow-hidden">
              <svg
                viewBox="0 0 500 80"
                preserveAspectRatio="none"
                className="w-full h-full"
              >
                <defs>
                  <linearGradient id="latencyGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#67e8f9" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Horizontal reference lines */}
                <line
                  x1="0"
                  y1="20"
                  x2="500"
                  y2="20"
                  stroke="var(--line)"
                  strokeDasharray="3 3"
                />
                <line
                  x1="0"
                  y1="50"
                  x2="500"
                  y2="50"
                  stroke="var(--line)"
                  strokeDasharray="3 3"
                />
                {/* Filled area */}
                <polygon
                  points="0,60 30,58 70,52 110,54 150,48 190,46 230,50 270,38 310,42 350,40 390,36 430,44 470,39 500,41 500,80 0,80"
                  fill="url(#latencyGlow)"
                />
                {/* Latency line */}
                <polyline
                  points="0,60 30,58 70,52 110,54 150,48 190,46 230,50 270,38 310,42 350,40 390,36 430,44 470,39 500,41"
                  fill="none"
                  stroke="var(--cyan)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Monitors Table Mockup */}
          <div className="border border-[var(--line)] rounded-[var(--radius)] overflow-hidden bg-[var(--panel-2)]/40 text-xs">
            <div className="hidden sm:grid grid-cols-12 gap-2 px-3 py-2 border-b border-[var(--line)] font-mono text-[9px] text-[var(--muted)] uppercase tracking-wider">
              <span className="col-span-5">MONITOR</span>
              <span className="col-span-2 text-center">INTERVAL</span>
              <span className="col-span-2 text-center">LATENCY</span>
              <span className="col-span-3 text-right">STATUS</span>
            </div>

            {/* Item 1 */}
            <div className="flex flex-col sm:grid sm:grid-cols-12 gap-2 px-3 py-2.5 border-b border-[var(--line)] items-center">
              <div className="col-span-5 flex items-center gap-2.5 w-full">
                <Globe size={14} className="text-[var(--cyan)] shrink-0" />
                <div className="truncate">
                  <strong className="block text-[var(--text)] font-medium">
                    Raytech Signal API
                  </strong>
                  <span className="font-mono text-[10px] text-[var(--muted)] truncate block">
                    https://api.signal.raytech.cloud/health
                  </span>
                </div>
              </div>
              <span className="col-span-2 font-mono text-[11px] text-[var(--muted)] text-center hidden sm:block">
                60s
              </span>
              <span className="col-span-2 font-mono text-[11px] text-[var(--cyan)] text-center hidden sm:block">
                38 ms
              </span>
              <div className="col-span-3 flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto mt-1 sm:mt-0">
                <span className="sm:hidden font-mono text-[10px] text-[var(--muted)]">
                  60s &middot; 38ms
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] font-mono text-[10px] text-[var(--green)] bg-[var(--green)]/10 border border-[var(--green)]/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)]" />
                  200 OK
                </span>
              </div>
            </div>

            {/* Item 2 */}
            <div className="flex flex-col sm:grid sm:grid-cols-12 gap-2 px-3 py-2.5 border-b border-[var(--line)] items-center">
              <div className="col-span-5 flex items-center gap-2.5 w-full">
                <Globe size={14} className="text-[var(--cyan)] shrink-0" />
                <div className="truncate">
                  <strong className="block text-[var(--text)] font-medium">
                    Gateway Web Publik
                  </strong>
                  <span className="font-mono text-[10px] text-[var(--muted)] truncate block">
                    https://signal.raytech.cloud
                  </span>
                </div>
              </div>
              <span className="col-span-2 font-mono text-[11px] text-[var(--muted)] text-center hidden sm:block">
                60s
              </span>
              <span className="col-span-2 font-mono text-[11px] text-[var(--cyan)] text-center hidden sm:block">
                52 ms
              </span>
              <div className="col-span-3 flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto mt-1 sm:mt-0">
                <span className="sm:hidden font-mono text-[10px] text-[var(--muted)]">
                  60s &middot; 52ms
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] font-mono text-[10px] text-[var(--green)] bg-[var(--green)]/10 border border-[var(--green)]/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)]" />
                  200 OK
                </span>
              </div>
            </div>

            {/* Item 3 */}
            <div className="flex flex-col sm:grid sm:grid-cols-12 gap-2 px-3 py-2.5 border-b border-[var(--line)] items-center">
              <div className="col-span-5 flex items-center gap-2.5 w-full">
                <HeartPulse size={14} className="text-[#f472b6] shrink-0" />
                <div className="truncate">
                  <strong className="block text-[var(--text)] font-medium">
                    Worker Backup PostgreSQL
                  </strong>
                  <span className="font-mono text-[10px] text-[var(--muted)] truncate block">
                    Ping Heartbeat setiap 24 jam &plusmn; 15 menit
                  </span>
                </div>
              </div>
              <span className="col-span-2 font-mono text-[11px] text-[var(--muted)] text-center hidden sm:block">
                Harian
              </span>
              <span className="col-span-2 font-mono text-[11px] text-[var(--muted)] text-center hidden sm:block">
                12 menit lalu
              </span>
              <div className="col-span-3 flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto mt-1 sm:mt-0">
                <span className="sm:hidden font-mono text-[10px] text-[var(--muted)]">
                  Ping: 12 menit lalu
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] font-mono text-[10px] text-[var(--green)] bg-[var(--green)]/10 border border-[var(--green)]/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)]" />
                  Check-in diterima
                </span>
              </div>
            </div>

            {/* Item 4 */}
            <div className="flex flex-col sm:grid sm:grid-cols-12 gap-2 px-3 py-2.5 items-center">
              <div className="col-span-5 flex items-center gap-2.5 w-full">
                <ShieldCheck size={14} className="text-[var(--cyan)] shrink-0" />
                <div className="truncate">
                  <strong className="block text-[var(--text)] font-medium">
                    SSL *.raytech.cloud
                  </strong>
                  <span className="font-mono text-[10px] text-[var(--muted)] truncate block">
                    Otoritas Let&apos;s Encrypt
                  </span>
                </div>
              </div>
              <span className="col-span-2 font-mono text-[11px] text-[var(--muted)] text-center hidden sm:block">
                Harian
              </span>
              <span className="col-span-2 font-mono text-[11px] text-[var(--cyan)] text-center hidden sm:block">
                Tersisa 64 hari
              </span>
              <div className="col-span-3 flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto mt-1 sm:mt-0">
                <span className="sm:hidden font-mono text-[10px] text-[var(--muted)]">
                  Tersisa 64 hari
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] font-mono text-[10px] text-[var(--cyan)] bg-[var(--cyan)]/10 border border-[var(--cyan)]/20">
                  <Lock size={10} />
                  Sertifikat Valid
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
