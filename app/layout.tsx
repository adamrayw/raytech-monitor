import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#090b0d',
  width: 'device-width',
  initialScale: 1,
}

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://monitor.raytech.cloud'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Raytech Monitor | Pemantauan Uptime Website dan API',
    template: '%s | Raytech Monitor',
  },
  description:
    'Pantau uptime website, API, sertifikat SSL, dan Heartbeat. Catat insiden dan bagikan status layanan melalui halaman publik.',
  keywords: [
    'uptime monitoring',
    'api monitor',
    'website uptime',
    'ssl certificate monitoring',
    'heartbeat monitor',
    'cron monitoring',
    'status page',
    'raytech cloud',
  ],
  authors: [{ name: 'Raytech Cloud Services', url: 'https://raytech.cloud' }],
  creator: 'Raytech',
  publisher: 'Raytech Cloud Services',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: siteUrl,
    siteName: 'Raytech Monitor',
    title: 'Raytech Monitor | Pemantauan Website, API, dan Infrastruktur',
    description:
      'Pantau HTTP, SSL, dan Heartbeat serta bagikan status layanan melalui halaman publik.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Raytech Monitor | Pemantauan Uptime Website dan API',
    description:
      'Pantau HTTP, SSL, dan Heartbeat serta sediakan halaman status publik.',
  },
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <body>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
