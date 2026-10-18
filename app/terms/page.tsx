import type { Metadata } from 'next'
import { LegalShell, OwnerApprovalNotice } from '@/components/legal/legal-shell'

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan Layanan (Terms of Service)',
  description:
    'Ketentuan penggunaan platform pemantauan uptime Raytech Monitor, batasan layanan, hak akses paket, dan aturan penggunaan wajar.',
  alternates: {
    canonical: '/terms',
  },
}

export default function TermsPage() {
  return (
    <LegalShell
      title="Syarat &amp; Ketentuan Layanan"
      subtitle="Perjanjian penggunaan platform Raytech Monitor antara pengguna dan pengelola layanan. Harap membaca ketentuan ini secara saksama sebelum menggunakan layanan kami."
      lastUpdated="18 Oktober 2026"
      badgeText="SYARAT &amp; KETENTUAN"
    >
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          1. Penerimaan Ketentuan
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Dengan mengakses situs web <strong>Raytech Monitor</strong> (
          <a href="https://monitor.raytech.cloud" className="text-[var(--cyan)] no-underline hover:underline">
            monitor.raytech.cloud
          </a>
          ) atau mendaftarkan akun melalui Google Sign-In, Anda menyetujui untuk terikat dengan Syarat &amp; Ketentuan ini. Jika Anda tidak menyetujui ketentuan ini, Anda tidak diperkenankan menggunakan platform kami.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          2. Sifat Layanan &amp; Batasan Upaya Terbaik (Best-Effort)
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Raytech Monitor menyediakan layanan pemantauan ketersediaan berbasis jaringan (HTTP/HTTPS uptime checking, validasi sertifikat SSL/TLS, sinyal heartbeat cron, dan halaman status publik).
        </p>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Layanan pemantauan ini disediakan atas dasar <strong>&quot;upaya terbaik&quot; (best-effort)</strong>. Meskipun infrastruktur kami dirancang untuk reliabilitas tinggi dan pemeriksaan berkala yang presisi, pengamatan status dapat dipengaruhi oleh fluktuasi rute transit internet global, kebijakan firewall penyedia hosting target, latensi pihak ketiga, atau pemeliharaan server berkala. Kami tidak menjamin tanpa syarat bahwa setiap gangguan pada server target akan terdeteksi seketika tanpa potensi jeda deteksi wajar sesuai interval yang Anda pilih.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          3. Penggunaan Wajar &amp; Target Pemantauan yang Dilarang
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Anda hanya berhak memantau endpoint web, API, atau sistem yang Anda miliki secara sah atau di mana Anda memiliki otorisasi tertulis dari pemilik sah sistem tersebut.
        </p>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Tindakan berikut ini secara tegas dilarang dan dapat mengakibatkan penangguhan akun seketika:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-[var(--muted)] text-xs">
          <li>
            Mencoba memantau alamat IP privat, loopback lokal, subnet internal cloud (SSRF probe), atau endpoint metadata cloud internal (misalnya 169.254.169.254).
          </li>
          <li>
            Memanfaatkan sistem pemantauan untuk melakukan pemindaian port sensitif (SSH, database, SMTP, Docker socket) atau aktivitas reconnaissance jaringan tanpa izin.
          </li>
          <li>
            Membanjiri endpoint pihak ketiga dengan permintaan berlebih (DDoS atau spam request) yang melampaui batasan interval wajar.
          </li>
          <li>
            Menyalahgunakan halaman status publik untuk menyebarkan konten ilegal, phishing, atau materi yang melanggar hukum.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          4. Hak Akses Paket (Free &amp; Pro)
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Raytech Monitor menyediakan dua tingkatan paket dengan kuota yang transparan:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3.5 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 text-xs">
            <strong className="text-[var(--text)] block mb-1">Paket Free (Gratis Selamanya)</strong>
            <ul className="list-disc pl-4 space-y-1 text-[var(--muted)] text-[11px]">
              <li>Maksimal 3 monitor HTTP</li>
              <li>Interval pemeriksaan minimum 5 menit (300 detik)</li>
              <li>1 monitor Heartbeat (cron)</li>
              <li>1 Halaman Status Publik</li>
              <li>Riwayat insiden dasar</li>
              <li>Pemberitahuan in-app</li>
            </ul>
          </div>

          <div className="p-3.5 rounded-[var(--radius)] border border-[var(--cyan)]/30 bg-[#0c1417] text-xs">
            <strong className="text-[var(--cyan)] block mb-1">Paket Pro (Rp49.000 / 30 Hari)</strong>
            <ul className="list-disc pl-4 space-y-1 text-[var(--muted)] text-[11px]">
              <li>Maksimal 20 monitor HTTP</li>
              <li>Interval pemeriksaan cepat 1 menit (60 detik)</li>
              <li>20 monitor Heartbeat</li>
              <li>5 Halaman Status Publik</li>
              <li>Pemantauan kedaluwarsa sertifikat SSL (peringatan 14 hari)</li>
              <li>Notifikasi email instan &amp; laporan pemulihan</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          5. Model Berlangganan &amp; Pembaruan Manual
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Paket Pro Raytech Monitor menganut prinsip <strong>pembaruan manual (manual renewal 30-day pass)</strong>:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)] text-xs">
          <li>
            Kami <strong>tidak menerapkan penarikan kartu kredit/debit otomatis secara berulang</strong> tanpa izin Anda.
          </li>
          <li>
            Setiap pembayaran berhasil menambahkan durasi 30 hari penuh ke tanggal akhir masa aktif akun Anda.
          </li>
          <li>
            Jika Anda melakukan perpanjangan saat masa aktif masih berjalan, sisa hari aktif Anda tidak akan hangus melainkan terakumulasi secara adil (+30 hari dari masa kedaluwarsa sebelumnya).
          </li>
          <li>
            Saat paket Pro kedaluwarsa, akun Anda akan ditransisikan secara aman ke kuota Free. Seluruh konfigurasi monitor tetap tersimpan aman, namun monitor di luar batas kuota Free akan dijeda dari eksekusi otomatis hingga Anda memperpanjang paket Pro kembali.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          6. Penangguhan &amp; Penghentian Layanan
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Kami berhak menangguhkan atau menghentikan akses akun yang melanggar batasan penggunaan wajar, melakukan serangan teknis terhadap server kami, atau mencoba mengeksploitasi celah keamanan sistem.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-[var(--text)] border-b border-[var(--line)] pb-2 m-0">
          7. Hukum yang Berlaku &amp; Penyelesaian Sengketa
        </h2>
        <p className="text-[var(--muted)] leading-relaxed m-0">
          Syarat dan Ketentuan ini diatur dan ditafsirkan sesuai dengan hukum yang berlaku di Republik Indonesia. Segala perselisihan yang timbul akan diupayakan untuk diselesaikan terlebih dahulu melalui musyawarah mufakat.
        </p>
        <OwnerApprovalNotice
          item="Klausul Forum Domisili Hukum &amp; Arbitrase"
          description="Pemilihan yurisdiksi pengadilan negeri spesifik atau penunjukan lembaga arbitrase formal menunggu persetujuan hukum resmi dari pemilik platform."
        />
      </section>
    </LegalShell>
  )
}
