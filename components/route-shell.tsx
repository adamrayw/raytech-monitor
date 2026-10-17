'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import MonitorApp, { LoginScreen } from './monitor-app'
import { ApiError, getMe, logout as apiLogout, type User } from '@/lib/api'
import { CircleAlert, RefreshCw } from 'lucide-react'

export default function AppRoute() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [connectivityError, setConnectivityError] = useState<string | null>(null)

  const checkSession = useCallback(async () => {
    setLoading(true)
    setConnectivityError(null)
    try {
      const currentUser = await getMe()
      setUser(currentUser)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setUser(null)
        if (typeof window !== 'undefined' && window.location.pathname !== '/') {
          router.replace('/')
        }
      } else {
        // API unavailable or network issue — do not automatically treat as logged out
        const msg =
          error instanceof Error
            ? error.message
            : 'Unable to connect to Raytech Monitor backend service.'
        setConnectivityError(msg)
      }
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    checkSession()
  }, [checkSession])

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="loading-mark" />
        <span>Checking session...</span>
      </div>
    )
  }

  if (connectivityError) {
    return (
      <main className="login-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="login-grid" />
        <div className="login-content" style={{ textAlign: 'center', maxWidth: 480, margin: '0 auto' }}>
          <div style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, margin: '0 auto 18px', border: '1px solid #552b35', color: '#fda4af', background: '#1d1215' }}>
            <CircleAlert size={22} />
          </div>
          <span className="eyebrow" style={{ color: '#fda4af' }}>CONNECTIVITY ISSUE</span>
          <h2 style={{ fontSize: 24, margin: '14px 0 10px', fontWeight: 500 }}>Unable to reach backend API</h2>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 24 }}>{connectivityError}</p>
          <button
            className="primary-button"
            style={{ margin: '0 auto' }}
            onClick={() => checkSession()}
          >
            <RefreshCw size={15} />
            Retry connection
          </button>
        </div>
      </main>
    )
  }

  if (!user) {
    return <LoginScreen />
  }

  const handleLogout = async () => {
    await apiLogout()
    setUser(null)
    router.replace('/')
  }

  return <MonitorApp user={user} onLogout={handleLogout} />
}
