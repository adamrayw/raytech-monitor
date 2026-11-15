'use client'

import React from 'react'
import { PlusCircle, Radio, BellCheck } from 'lucide-react'

export function HowItWorks() {
  const steps = [
    {
      num: '01',
      icon: PlusCircle,
      title: 'Tambahkan layanan Anda',
      description:
        'Masukkan URL website atau API, atau atur monitor Heartbeat untuk background cron job.',
    },
    {
      num: '02',
      icon: Radio,
      title: 'Kami memantaunya',
      description:
        'Raytech Monitor memeriksa ketersediaan dan latency sesuai interval paket. Pemantauan sertifikat SSL tersedia pada paket Pro.',
    },
    {
      num: '03',
      icon: BellCheck,
      title: 'Tetap dapatkan informasi',
      description:
        'Tinjau penyebab insiden dan publikasikan halaman status. Semua paket mendapat notifikasi dalam aplikasi, sedangkan email tersedia pada Pro.',
    },
  ]

  return (
    <section id="how-it-works" className="scroll-mt-20 py-20 px-5 sm:px-8 border-t border-[var(--line)]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block mb-2">
            ALUR KERJA
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] mb-3">
            Mulai monitoring dalam tiga langkah sederhana.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed m-0">
            Mulai tanpa instalasi agent yang rumit atau perubahan infrastruktur.
          </p>
        </div>

        {/* 3-Step Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {steps.map((step, idx) => {
            const Icon = step.icon
            return (
              <div
                key={idx}
                className="relative p-6 sm:p-7 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-6">
                    <span className="font-mono text-2xl font-medium text-[var(--cyan)]">
                      {step.num}
                    </span>
                    <div className="w-8 h-8 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center text-[var(--muted)]">
                      <Icon size={16} />
                    </div>
                  </div>

                  <h3 className="text-base font-medium text-[var(--text)] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed m-0">
                    {step.description}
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
