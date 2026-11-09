import type { Metadata } from 'next'
import AppRoute from '@/components/route-shell'

export const metadata: Metadata = {
  title: 'Administration | Raytech Monitor',
  robots: { index: false, follow: false },
}

export default function AdminPage() {
  return <AppRoute />
}
