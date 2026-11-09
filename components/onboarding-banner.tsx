'use client'

import { useEffect, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { recordProductEvent, type User } from '@/lib/api'

interface OnboardingBannerProps {
  user: User
  onStartCreate: () => void
}

export function OnboardingBanner({ user, onStartCreate }: OnboardingBannerProps) {
  const [dismissed, setDismissed] = useState(true)
  const storageKey = `raytech_onboarding_v1_2:${user.id || user.email || 'unknown'}`

  useEffect(() => {
    setDismissed(window.localStorage.getItem(storageKey) === 'true')
  }, [storageKey])

  const handleDismiss = () => {
    window.localStorage.setItem(storageKey, 'true')
    setDismissed(true)
  }

  const handleStart = () => {
    void recordProductEvent('onboarding_started', { page_path: '/app' }).catch(() => undefined)
    onStartCreate()
  }

  if (dismissed) {
    return (
      <div className="onboarding-empty">
        <div>
          <h3>Belum ada monitor</h3>
          <p>Buat monitor untuk mulai memeriksa website atau API Anda.</p>
        </div>
        <button type="button" className="secondary-button" onClick={handleStart}>
          <Plus size={16} aria-hidden="true" />
          Buat monitor
        </button>
      </div>
    )
  }

  return (
    <section className="onboarding-panel" aria-labelledby="onboarding-title">
      <button
        type="button"
        className="onboarding-close"
        onClick={handleDismiss}
        aria-label="Tutup panduan monitor pertama"
      >
        <X size={17} aria-hidden="true" />
      </button>
      <span className="eyebrow">MONITOR PERTAMA</span>
      <h3 id="onboarding-title">Pantau website atau API pertama Anda</h3>
      <p>
        Masukkan URL publik, pilih interval pemeriksaan, lalu simpan. Paket Free memeriksa hingga tiga monitor setiap lima menit.
      </p>
      <button type="button" className="primary-button" onClick={handleStart}>
        <Plus size={16} aria-hidden="true" />
        Buat monitor pertama
      </button>
    </section>
  )
}
