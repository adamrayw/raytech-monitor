'use client'

import React, { useState } from 'react'
import { ChevronDown, HelpCircle } from 'lucide-react'

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const faqs = [
    {
      q: 'Bagaimana Raytech Monitor mendeteksi downtime?',
      a: 'Mesin pemantauan memeriksa resolusi DNS, koneksi ke IP publik yang telah divalidasi, waktu respons, dan rentang status HTTP yang Anda tentukan. Status down ditetapkan setelah dua kegagalan berturut-turut. Pemulihan juga memerlukan dua pemeriksaan HTTP yang berhasil agar gangguan sesaat tidak langsung mengubah status.',
    },
    {
      q: 'Bagaimana alert dan notifikasi bekerja?',
      a: 'Semua akun menerima feed notifikasi dalam aplikasi. Paket Free dapat mengaktifkan email ketika monitor HTTP terkonfirmasi down dan ketika layanan pulih. Paket Pro juga mendapat email untuk Heartbeat dan peristiwa SSL, serta fasilitas test email.',
    },
    {
      q: 'Bagaimana pemantauan sertifikat SSL/TLS bekerja?',
      a: 'Pemantauan SSL tersedia pada paket Pro untuk monitor HTTPS. Sistem memeriksa sertifikat setiap 12 jam, mencatat penerbit, subjek, nomor seri, dan tanggal kedaluwarsa. Peringatan dibuat ketika sertifikat tidak valid, sudah kedaluwarsa, atau memasuki batas peringatan 14 hari.',
    },
    {
      q: 'Apa itu monitor Heartbeat untuk cron?',
      a: 'Heartbeat digunakan untuk proses latar belakang seperti backup database, queue worker, cron malam, atau ETL terjadwal. Raytech menyediakan URL unik yang dipanggil melalui HTTP GET atau POST setelah tugas berjalan. Jika ping melewati interval dan grace period, sistem membuka insiden.',
    },
    {
      q: 'Bagaimana pembayaran Pro bekerja?',
      a: 'Raytech Monitor Pro berharga Rp29.000 untuk 30 hari. Pembayaran dilakukan dengan QRIS melalui QRISGate dan tidak memakai auto-debit. Setiap pembayaran terverifikasi menambah 30 hari. Jika Anda membayar saat Pro masih aktif, 30 hari baru ditambahkan setelah tanggal berakhir yang sedang berjalan.',
    },
    {
      q: 'Apa yang terjadi saat Pro berakhir?',
      a: 'Akun beralih ke limit Free: 3 monitor HTTP, 1 Heartbeat, dan 1 halaman status. Semua konfigurasi dan riwayat insiden tetap tersimpan. Resource tertua sesuai kuota Free tetap aktif, sedangkan resource tambahan dijeda sampai Pro diaktifkan kembali.',
    },
    {
      q: 'Bisakah saya membatalkan atau meminta pengembalian dana?',
      a: 'Tidak ada langganan berulang yang perlu dibatalkan karena Pro tidak diperpanjang otomatis. Akses tetap aktif sampai masa 30 hari berakhir. Pembelian yang sudah terverifikasi umumnya bersifat final. Untuk transaksi ganda, kegagalan aktivasi, atau klarifikasi tagihan, hubungi support@raytech.cloud dan sertakan nomor invoice serta bukti pembayaran.',
    },
  ]

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  return (
    <section id="faq" className="scroll-mt-20 py-20 px-5 sm:px-8 border-t border-[var(--line)]">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border border-[var(--cyan)]/30 bg-[var(--cyan)]/5 text-[var(--cyan)] font-mono text-[10px] tracking-widest uppercase mb-3">
            <HelpCircle size={12} />
            <span>PERTANYAAN UMUM</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] m-0">
            Pertanyaan yang sering diajukan.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-2 mb-0">
            Penjelasan tentang pemeriksaan, alert, SSL, Heartbeat, dan pembayaran manual 30 hari.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx
            return (
              <div
                key={idx}
                className="rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-left bg-transparent border-0 cursor-pointer text-xs sm:text-sm font-medium text-[var(--text)] hover:text-[var(--cyan)] transition-colors"
                >
                  <span className="pr-4">{faq.q}</span>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 text-[var(--muted)] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[var(--cyan)]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs text-[var(--muted)] leading-relaxed border-t border-[var(--line)] pt-3 animate-in fade-in duration-150">
                    {faq.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
