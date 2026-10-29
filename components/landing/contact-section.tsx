'use client'

import React from 'react'
import { Mail, MapPin, MessageSquare, ExternalLink } from 'lucide-react'
import { businessInfo } from '@/lib/business-info'

export function ContactSection() {
  return (
    <section id="contact" className="scroll-mt-20 py-16 px-5 sm:px-8 border-t border-[var(--line)] bg-[#07090b]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="mb-10 text-center sm:text-left">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block mb-1.5">
            BUSINESS IDENTITY &amp; SUPPORT
          </span>
          <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-[var(--text)] m-0">
            Contact Information &amp; Operations
          </h2>
          <p className="text-xs text-[var(--muted)] m-0 mt-1">
            Informasi Kontak &amp; Operasional Resmi Platform Raytech Monitor
          </p>
        </div>

        {/* 3-Column Grid for Desktop, Stacked Cards for Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Support Email */}
          <div className="p-5 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3 text-[var(--cyan)]">
                <div className="w-7 h-7 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center">
                  <Mail size={14} />
                </div>
                <div>
                  <h3 className="text-xs font-mono font-medium uppercase tracking-wider text-[var(--text)] m-0">
                    Support Email
                  </h3>
                  <span className="text-[10px] font-mono text-[var(--faint)] block">
                    Email Dukungan Teknis
                  </span>
                </div>
              </div>
              <p className="text-xs text-[var(--muted)] m-0 mb-4 leading-relaxed">
                Saluran resmi penanganan kendala pemantauan, verifikasi invoice, dan pertanyaan teknis.
              </p>
            </div>
            <div>
              <a
                href={`mailto:${businessInfo.supportEmail}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--cyan)] hover:underline break-all"
              >
                <span>{businessInfo.supportEmail}</span>
                <ExternalLink size={11} />
              </a>
            </div>
          </div>

          {/* Card 2: Official Phone / WhatsApp */}
          <div className="p-5 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3 text-[var(--cyan)]">
                <div className="w-7 h-7 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center">
                  <MessageSquare size={14} />
                </div>
                <div>
                  <h3 className="text-xs font-mono font-medium uppercase tracking-wider text-[var(--text)] m-0">
                    Official Phone / WhatsApp
                  </h3>
                  <span className="text-[10px] font-mono text-[var(--faint)] block">
                    Telepon / WhatsApp Resmi
                  </span>
                </div>
              </div>
              <p className="text-xs text-[var(--muted)] m-0 mb-4 leading-relaxed">
                Layanan pesan singkat untuk koordinasi administratif dan konfirmasi verifikasi merchant.
              </p>
            </div>
            <div>
              <a
                href={businessInfo.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--cyan)] hover:underline"
              >
                <span>{businessInfo.supportPhone}</span>
                <ExternalLink size={11} />
              </a>
            </div>
          </div>

          {/* Card 3: Operating Business Address */}
          <div className="p-5 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3 text-[var(--cyan)]">
                <div className="w-7 h-7 rounded-[2px] bg-[var(--panel-2)] border border-[var(--line-bright)] grid place-items-center">
                  <MapPin size={14} />
                </div>
                <div>
                  <h3 className="text-xs font-mono font-medium uppercase tracking-wider text-[var(--text)] m-0">
                    Operating Business Address
                  </h3>
                  <span className="text-[10px] font-mono text-[var(--faint)] block">
                    Alamat Operasional Usaha
                  </span>
                </div>
              </div>
              <address className="not-italic font-mono text-xs text-[var(--muted)] leading-relaxed m-0 mb-3">
                {businessInfo.businessAddress}
              </address>
            </div>
            <div className="text-[10px] font-mono text-[var(--faint)]">
              <span>{businessInfo.country}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
