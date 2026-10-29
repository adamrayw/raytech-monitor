import type { Metadata } from 'next'
import { LegalShell, OwnerApprovalNotice } from '@/components/legal/legal-shell'

export const metadata: Metadata = {
  title: 'Kebijakan Pengembalian Dana (Refund Policy)',
  description:
    'Kebijakan pengembalian dana, pembatalan, dan transparansi tagihan langganan 30 hari Raytech Monitor.',
  alternates: {
    canonical: '/refund',
  },
}

export default function RefundPage() {
  return (
    <LegalShell
      title="Kebijakan Pengembalian Dana &amp; Pembatalan"
      subtitle="Transparansi menyeluruh mengenai skema pembayaran mandiri, penanganan kendala transaksi, dan aturan pengembalian dana pada Raytech Monitor."
      lastUpdated="18 Oktober 2026"
      badgeText="KEBIJAKAN REFUND"
    >
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          1. Prinsip Pembayaran Tanpa Biaya Berulang Otomatis
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Di Raytech Monitor, kami mengutamakan kenyamanan dan kepastian finansial pengguna. Paket <strong>Raytech Monitor Pro (Rp49.000 / 30 Hari)</strong> menggunakan sistem <strong>pembelian tiket akses mandiri (30-day access pass)</strong>.
        </p>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Hal ini berarti:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)] text-xs">
          <li>
            <strong>Tidak ada pemotongan saldo atau kartu otomatis</strong> saat masa aktif 30 hari Anda berakhir.
          </li>
          <li>
            Anda tidak perlu khawatir tentang tagihan tersembunyi atau lupa membatalkan langganan.
          </li>
          <li>
            Pembaruan hanya terjadi apabila Anda secara sadar mengklik tombol perpanjang dan menyelesaikan pembayaran faktur baru melalui payment gateway resmi Duitku.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          2. Pembatalan &amp; Sisa Waktu Berbayar
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Karena sistem kami tidak memberlakukan tagihan berulang, Anda tidak perlu mengajukan &quot;pembatalan langganan&quot; untuk menghentikan pemotongan dana di masa mendatang.
        </p>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Jika Anda memutuskan untuk tidak lagi memperpanjang paket Pro:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)] text-xs">
          <li>
            Hak akses Pro Anda akan tetap aktif penuh hingga tanggal berakhirnya periode yang telah Anda bayar.
          </li>
          <li>
            Setelah melewati tanggal kedaluwarsa, akun Anda akan beralih ke kuota Free secara otomatis tanpa penalti.
          </li>
          <li>
            Seluruh data monitor dan konfigurasi Anda tetap disimpan dengan aman di database kami.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          3. Pengembalian Dana (Refund) &amp; Transaksi Ganda
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Pada umumnya, pembelian paket Pro yang telah terverifikasi dan aktif di sistem bersifat final karena sumber daya komputasi pemeriksaan monitor langsung dialokasikan untuk akun Anda.
        </p>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Namun, kami berkomitmen untuk menyelesaikan kendala pembayaran yang sah dalam kondisi berikut:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)] text-xs">
          <li>
            <strong>Pembayaran Ganda (Duplicate Charge):</strong> Jika saldo Anda terpotong lebih dari satu kali untuk nomor faktur yang sama akibat gangguan jaringan gateway, kelebihan dana akan dikembalikan penuh atau dikonversikan menjadi perpanjangan durasi masa aktif Pro sesuai persetujuan Anda.
          </li>
          <li>
            <strong>Kegagalan Aktivasi Sistemik:</strong> Jika pembayaran Anda telah berhasil didebit oleh bank/penyedia e-wallet namun sistem gagal mengaktifkan paket Pro Anda dalam waktu 24 jam setelah verifikasi manual, Anda berhak mengajukan pengembalian dana penuh.
          </li>
        </ul>

        <OwnerApprovalNotice
          item="Batas Waktu Pengajuan Refund &amp; Ketentuan Biaya Transfer Bank"
          description="Batas waktu baku (SLA hari pengajuan) dan pemotongan biaya administrasi antar-bank/gateway untuk proses refund menunggu persetujuan dan keputusan resmi pemilik platform."
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          4. Cara Mengajukan Bantuan Tagihan
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Jika Anda mengalami kendala pembayaran, silakan hubungi tim dukungan kami dengan menyertakan:
        </p>
        <ol className="list-decimal pl-5 space-y-1 text-[var(--muted)] text-xs">
          <li>Alamat email akun Google yang terdaftar di Raytech Monitor.</li>
          <li>Nomor referensi faktur (Invoice ID / External ID yang tertera di menu Billing).</li>
          <li>Bukti transfer atau konfirmasi pemotongan dari penyedia pembayaran.</li>
        </ol>
        <p className="text-[var(--muted)] leading-relaxed m-0 mt-3">
          Kirimkan informasi tersebut melalui email resmi kami di:{' '}
          <a href="mailto:support@raytech.cloud" className="text-[var(--cyan)] no-underline hover:underline">
            support@raytech.cloud
          </a>{' '}
          atau kunjungi halaman{' '}
          <a href="/contact" className="text-[var(--cyan)] no-underline hover:underline">
            Bantuan &amp; Kontak
          </a>
          . Tim kami akan merespons permohonan Anda secepat mungkin pada jam kerja operasional.
        </p>
      </section>
    </LegalShell>
  )
}
