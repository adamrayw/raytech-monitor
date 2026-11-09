export interface BusinessInfo {
  legalName: string
  brandName: string
  supportEmail: string
  supportPhone: string
  whatsappNumber: string
  whatsappUrl: string
  businessAddress: string
  city: string
  province: string
  postalCode: string
  country: string
}

/**
 * Konfigurasi Informasi Usaha & Kontak Resmi Raytech.
 * Nilai dapat disesuaikan melalui environment variable (.env.local) atau diubah langsung pada file ini.
 * Pastikan data ini selaras dengan dokumen verifikasi merchant QRISGate.
 */
export const businessInfo: BusinessInfo = {
  legalName: process.env.NEXT_PUBLIC_BUSINESS_LEGAL_NAME || 'Raytech Cloud Services',
  brandName: 'Raytech',
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@raytech.cloud',
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || '0896 7048 6862',
  whatsappNumber: '6289670486862',
  whatsappUrl: 'https://wa.me/6289670486862',
  businessAddress:
    process.env.NEXT_PUBLIC_BUSINESS_ADDRESS ||
    'Jl. Kakatua Raya, Pd. Kacang Tim., Kec. Pd. Aren, Kota Tangerang Selatan, Banten 15226',
  city: process.env.NEXT_PUBLIC_BUSINESS_CITY || 'Kota Tangerang Selatan',
  province: process.env.NEXT_PUBLIC_BUSINESS_PROVINCE || 'Banten',
  postalCode: process.env.NEXT_PUBLIC_BUSINESS_POSTAL_CODE || '15226',
  country: 'Indonesia',
}
