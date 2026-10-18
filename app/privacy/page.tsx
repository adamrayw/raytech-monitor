import type { Metadata } from 'next'
import { LegalShell, OwnerApprovalNotice } from '@/components/legal/legal-shell'

export const metadata: Metadata = {
  title: 'Kebijakan Privasi (Privacy Policy)',
  description:
    'Kebijakan privasi resmi Raytech Monitor mengenai pengumpulan, pemrosesan, dan perlindungan data monitoring, akun Google, dan transaksi.',
  alternates: {
    canonical: '/privacy',
  },
}

export default function PrivacyPage() {
  return (
    <LegalShell
      title="Kebijakan Privasi"
      subtitle="Transparansi menyeluruh mengenai data yang kami kumpulkan, cara kami menggunakannya, dan bagaimana data Anda dilindungi saat menggunakan Raytech Monitor."
      lastUpdated="18 Oktober 2026"
      badgeText="KEBIJAKAN PRIVASI"
    >
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          1. Pendahuluan
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Selamat datang di <strong>Raytech Monitor</strong> (bagian dari ekosistem Raytech Cloud Services di bawah domain{' '}
          <a href="https://raytech.cloud" target="_blank" rel="noreferrer" className="text-[var(--cyan)] no-underline hover:underline">
            raytech.cloud
          </a>
          ). Kami menghormati privasi Anda dan berkomitmen untuk mengelola data akun serta metrik monitoring Anda secara transparan, bertanggung jawab, dan aman.
        </p>
        <OwnerApprovalNotice
          item="Badan Hukum &amp; Alamat Resmi Perusahaan"
          description="Nama entitas bisnis berbadan hukum resmi, nomor izin usaha, dan domisili hukum fisik pengelola Raytech Monitor belum dicantumkan secara publik dan menunggu penetapan final pemilik sebelum peluncuran resmi."
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          2. Data yang Kami Kumpulkan
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Raytech Monitor hanya mengumpulkan data yang diperlukan secara wajar untuk menyediakan layanan pemantauan ketersediaan sistem:
        </p>

        <div className="space-y-3 pl-2">
          <div>
            <h3 className="text-sm font-medium text-[var(--text)] m-0">A. Informasi Akun Google (OAuth 2.0)</h3>
            <p className="text-[var(--muted)] text-xs mt-1 mb-0 leading-relaxed">
              Saat Anda masuk melalui Google Sign-In, kami menerima informasi profil dasar meliputi nama lengkap, alamat email, foto profil, dan identitas unik subjek Google (Google ID). Kami tidak pernah memiliki akses ke kata sandi akun Google Anda.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-[var(--text)] m-0">B. Data Konfigurasi &amp; Riwayat Pemantauan</h3>
            <p className="text-[var(--muted)] text-xs mt-1 mb-0 leading-relaxed">
              Nama monitor, URL target endpoint publik yang Anda daftarkan, frekuensi interval pemeriksaan, batas ambang latensi, status HTTP, waktu respon jaringan (dalam milidetik), ringkasan sertifikat SSL publik, serta log insiden mati (downtime) dan pemulihan.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-[var(--text)] m-0">C. Data Heartbeat (Cron) Monitoring</h3>
            <p className="text-[var(--muted)] text-xs mt-1 mb-0 leading-relaxed">
              Token unik heartbeat yang dihasilkan, waktu kedatangan sinyal ping (heartbeat pings), serta alamat IP pengirim sinyal pemeriksaan periodik latar belakang.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-[var(--text)] m-0">D. Data Transaksi Pembayaran</h3>
            <p className="text-[var(--muted)] text-xs mt-1 mb-0 leading-relaxed">
              Nomor referensi faktur (Invoice ID), external ID, paket langganan (Free atau Pro), riwayat tanggal aktivasi, status pembayaran, dan metode pembayaran yang dipilih melalui payment gateway. Kami <strong>tidak pernah</strong> mengumpulkan, memproses, atau menyimpan nomor kartu kredit/debit secara langsung di server kami.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          3. Penggunaan Data &amp; Penyedia Pihak Ketiga
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Data Anda digunakan semata-mata untuk menjalankan fungsionalitas pemantauan ketersediaan, mendeteksi gangguan layanan, mengirimkan notifikasi insiden yang Anda kehendaki, dan mengelola hak akses paket Anda.
        </p>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Dalam menyediakan layanan ini, kami bekerja sama dengan penyedia infrastruktur pihak ketiga tepercaya:
        </p>

        <ul className="list-disc pl-5 space-y-2 text-[var(--muted)] text-xs">
          <li>
            <strong className="text-[var(--text)]">Google LLC:</strong> Digunakan untuk autentikasi identitas akun pengguna secara aman melalui Google OAuth 2.0.
          </li>
          <li>
            <strong className="text-[var(--text)]">Resend, Inc.:</strong> Digunakan untuk pengiriman email transaksional, konfirmasi faktur langganan, peringatan dini masa kedaluwarsa, dan notifikasi insiden pemantauan.
          </li>
          <li>
            <strong className="text-[var(--text)]">PT Sinar Digital Terdepan (Xendit):</strong> Digunakan sebagai payment gateway berizin untuk pemrosesan pembayaran faktur langganan mandiri (QRIS, Virtual Account, E-Wallet).
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          4. Keamanan Data &amp; Batasan Teknis
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Kami menerapkan praktik pengamanan modern berbasis standar industri, termasuk enkripsi transit HTTPS/TLS, perlindungan SSRF socket-level IP pinning, pembatasan ukuran payload request (bounded request bodies), session cookie dengan flag HTTPOnly dan SameSite Lax, serta pengamanan koneksi database berpartisi.
        </p>
        <p className="text-[var(--muted)] leading-relaxed m-0 text-xs text-[var(--faint)]">
          Pernyataan ini mencerminkan arsitektur teknis yang diterapkan secara nyata. Kami tidak membuat jaminan mutlak atau pernyataan sepihak bahwa sistem terbebas dari segala bentuk risiko eksternal di luar kendali wajar.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          5. Retensi Data &amp; Hak Penghapusan Akun
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Data konfigurasi dan riwayat insiden disimpan selama akun Anda aktif. Jika Anda ingin menghapus seluruh data pemantauan, riwayat insiden, dan akun Anda secara permanen dari server kami, Anda dapat mengajukan permohonan penghapusan data kapan saja dengan menghubungi kami melalui saluran resmi di halaman Bantuan.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          6. Kontak &amp; Pertanyaan Privasi
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Untuk pertanyaan mengenai pemrosesan data pribadi Anda atau permohonan hak subjek data, silakan hubungi tim kami melalui email:{' '}
          <a href="mailto:alerts@raytech.cloud" className="text-[var(--cyan)] no-underline hover:underline">
            alerts@raytech.cloud
          </a>{' '}
          atau kunjungi portal{' '}
          <a href="/contact" className="text-[var(--cyan)] no-underline hover:underline">
            Bantuan &amp; Kontak
          </a>
          .
        </p>
      </section>
    </LegalShell>
  )
}
