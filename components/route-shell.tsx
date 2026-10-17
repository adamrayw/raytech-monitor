'use client'

import { useRouter } from 'next/navigation'
import MonitorApp from './monitor-app'
import { apiFetch } from '@/lib/api'

const bypassUser = { name: 'Raytech Admin', email: 'admin@raytech.local' }

export default function AppRoute() {
  const router = useRouter()

  const logout = async () => {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined)
    router.replace('/')
  }

  return <MonitorApp user={bypassUser} onLogout={logout} />
}
