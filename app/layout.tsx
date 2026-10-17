import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = { title: 'RAYTECH / MONITOR', description: 'Simple monitoring for websites and APIs.', generator: 'Raytech' }
export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#090b0d', userScalable: false }
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body></html> }
