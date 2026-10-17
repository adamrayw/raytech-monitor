'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import MonitorApp, { LoginScreen } from './monitor-app'
import { apiFetch } from '@/lib/api'

export default function AppRoute() {
  const router = useRouter()
  const [user, setUser] = useState<{ name?: string; email?: string; picture?: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch<{ user?: { name?: string; email?: string; picture?: string }; name?: string; email?: string; picture?: string }>('/auth/me')
      .then((data) => setUser(data.user || data))
      .catch((error) => {
        if (error.status === 401) router.replace('/')
      })
      .finally(() => setLoading(false))
  }, [router])

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="loading-mark" />
        <span>Checking session</span>
      </div>
    )
  }

  if (!user) return <LoginScreen />

  const logout = async () => {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined)
    router.replace('/')
  }

  return <MonitorApp user={user} onLogout={logout} />
}
