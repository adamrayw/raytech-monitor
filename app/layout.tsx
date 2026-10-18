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
    default: 'Raytech Monitor — Website, API & Infrastructure Uptime Monitoring',
    template: '%s | Raytech Monitor',
  },
  description:
    'Simple, reliable uptime monitoring for websites, APIs, SSL certificates, and heartbeat workers. Detect outages instantly and maintain transparent public status pages.',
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
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-dark-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'Raytech Monitor',
    title: 'Raytech Monitor — Website, API & Infrastructure Monitoring',
    description:
      'Detect outages instantly with HTTP, SSL, and Heartbeat monitoring. Keep users informed with public status pages.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Raytech Monitor — Website & API Uptime Monitoring',
    description:
      'Detect outages instantly with HTTP, SSL, and Heartbeat monitoring. Transparent public status pages.',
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
    <html lang="en">
      <body>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
