export interface BusinessInfo {
  legalName: string
  brandName: string
  supportEmail: string
  supportPhone: string
  businessAddress: string
  city: string
  province: string
  postalCode: string
  country: string
  operatingHours: string
  operationalNotice: string
}

/**
 * Konfigurasi Informasi Usaha & Kontak Resmi Raytech.
 * Nilai dapat disesuaikan melalui environment variable (.env.local) atau diubah langsung pada file ini.
 * Pastikan data ini selaras dengan dokumen verifikasi merchant Duitku.
 */
export const businessInfo: BusinessInfo = {
  legalName: process.env.NEXT_PUBLIC_BUSINESS_LEGAL_NAME || 'Raytech Cloud Services',
  brandName: 'Raytech',
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'alerts@raytech.cloud',
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || '+62 812-3000-8890',
  businessAddress: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || 'Jl. Raya Darmo Permai III, Surabaya, Jawa Timur',
  city: process.env.NEXT_PUBLIC_BUSINESS_CITY || 'Surabaya',
  province: process.env.NEXT_PUBLIC_BUSINESS_PROVINCE || 'Jawa Timur',
  postalCode: process.env.NEXT_PUBLIC_BUSINESS_POSTAL_CODE || '60226',
  country: 'Indonesia',
  operatingHours: 'Senin – Minggu, 24/7 (Sistem Pemantauan Otomatis)',
  operationalNotice: 'Bantuan teknis dan administrasi penagihan dilayani melalui email resmi alerts@raytech.cloud dengan prinsip antrean wajar.',
}
