import type { Metadata } from 'next'
import { LegalShell, OwnerApprovalNotice } from '@/components/legal/legal-shell'
import { Mail, Globe, Clock, ShieldCheck, MessageSquare } from 'lucide-react'
import { businessInfo } from '@/lib/business-info'

export const metadata: Metadata = {
  title: 'Kontak & Bantuan Dukungan (Contact / Support)',
  description:
    'Saluran komunikasi resmi bantuan teknis, kendala penagihan, pelaporan bug, dan informasi kontak platform Raytech Monitor.',
  alternates: {
    canonical: '/contact',
  },
}

export default function ContactPage() {
  return (
    <LegalShell
      title="Bantuan &amp; Kontak Resmi"
      subtitle="Saluran komunikasi langsung untuk bantuan operasional, verifikasi pembayaran, pelaporan celah keamanan, dan permohonan hak akun."
      lastUpdated="18 Oktober 2026"
      badgeText="BANTUAN &amp; DUKUNGAN"
    >
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          1. Saluran Komunikasi Resmi
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Tim Raytech Monitor siap membantu Anda mengatasi kendala teknis pemantauan, verifikasi faktur langganan, atau pertanyaan seputar platform.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Email Support Card */}
          <div className="p-4 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)]">
            <div className="flex items-center gap-2 mb-2 text-[var(--cyan)]">
              <Mail size={16} />
              <strong className="text-xs font-mono uppercase tracking-wider text-[var(--text)]">
                Email Dukungan Teknis &amp; Tagihan
              </strong>
            </div>
            <p className="text-xs text-[var(--muted)] m-0 mb-3">
              Kirimkan pertanyaan, nomor invoice, atau tangkapan layar kendala teknis Anda.
            </p>
            <a
              href="mailto:alerts@raytech.cloud"
              className="font-mono text-xs text-[var(--cyan)] hover:underline break-all"
            >
              alerts@raytech.cloud
            </a>
          </div>

          {/* Parent Ecosystem Card */}
          <div className="p-4 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)]">
            <div className="flex items-center gap-2 mb-2 text-[var(--cyan)]">
              <Globe size={16} />
              <strong className="text-xs font-mono uppercase tracking-wider text-[var(--text)]">
                Ekosistem Raytech Cloud
              </strong>
            </div>
            <p className="text-xs text-[var(--muted)] m-0 mb-3">
              Kunjungi portal utama layanan cloud dan produk infrastruktur Raytech.
            </p>
            <a
              href="https://raytech.cloud"
              target="_blank"
              rel="noreferrer"
              className="font-mono text-xs text-[var(--cyan)] hover:underline"
            >
              raytech.cloud &rarr;
            </a>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          2. Jam Operasional &amp; Ekspektasi Respons
        </h2>
        <div className="p-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 text-xs space-y-2">
          <div className="flex items-center gap-2 text-[var(--text)] font-medium">
            <Clock size={15} className="text-[var(--cyan)]" />
            <span>Ketersediaan Bantuan &amp; Pemantauan Sistem</span>
          </div>
          <p className="m-0 text-[var(--muted)] leading-relaxed text-xs">
            Bantuan teknis dan administrasi penagihan dilayani melalui email resmi <code>alerts@raytech.cloud</code> dengan prinsip antrean wajar (best-effort). Sistem pemantauan otomatis (HTTP, Heartbeat, SSL) beroperasi 24 jam sehari, 7 hari seminggu tanpa henti.
          </p>
          <p className="m-0 text-[var(--faint)] text-[11px] leading-relaxed">
            * Kami tidak memberikan janji atau klaim layanan pelanggan tatap muka atau hotline telepon manusia 24/7.
          </p>
        </div>

        <OwnerApprovalNotice
          item="Jadwal Jam Kerja &amp; Komitmen SLA Respons Dukungan"
          description="Jadwal jam kerja definitif staf penanganan tiket (usulan draft: Senin–Jumat 09.00–18.00 WIB) dan target waktu respons resmi menunggu persetujuan dan penetapan pemilik platform."
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          3. Panduan Pengajuan Kendala Spesifik
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-[var(--muted)] text-xs">
          <li>
            <strong className="text-[var(--text)]">Verifikasi Pembayaran Manual:</strong> Sertakan alamat email terdaftar, tanggal pembayaran, nama rekening pengirim, dan nomor referensi faktur (Invoice ID).
          </li>
          <li>
            <strong className="text-[var(--text)]">Pelaporan Celah Keamanan (Responsible Disclosure):</strong> Jika Anda menemukan kerentanan keamanan, harap laporkan secara privat ke <code>alerts@raytech.cloud</code> dengan subjek <code>[SECURITY DISCLOSURE]</code> sebelum mempublikasikannya ke pihak lain.
          </li>
          <li>
            <strong className="text-[var(--text)]">Penghapusan Akun &amp; Data:</strong> Tuliskan subjek <code>[PERMOHONAN HAPUS AKUN]</code> dari email Google yang bersangkutan untuk verifikasi kepemilikan.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          4. Domisili &amp; Legalitas Perusahaan
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)]">
            <strong className="text-xs font-mono uppercase tracking-wider text-[var(--text)] block mb-1">
              Alamat Usaha Resmi Terdaftar
            </strong>
            <address className="not-italic font-mono text-xs text-[var(--muted)] leading-relaxed">
              {businessInfo.legalName}<br />
              {businessInfo.businessAddress}<br />
              {businessInfo.city}, {businessInfo.province} {businessInfo.postalCode}<br />
              {businessInfo.country}
            </address>
          </div>
          <div className="p-4 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)]">
            <strong className="text-xs font-mono uppercase tracking-wider text-[var(--text)] block mb-1">
              Telepon &amp; Saluran Komunikasi
            </strong>
            <p className="font-mono text-xs text-[var(--cyan)] m-0 mb-1">
              {businessInfo.supportPhone}
            </p>
            <p className="text-[11px] text-[var(--faint)] m-0">
              Layanan administratif dan konfirmasi verifikasi merchant.
            </p>
          </div>
        </div>
      </section>
    </LegalShell>
  )
}
