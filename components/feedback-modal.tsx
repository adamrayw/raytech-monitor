'use client'

import { FormEvent, useEffect, useRef, useState } from 'react'
import { MessageSquareText, X } from 'lucide-react'
import {
  submitFeedback,
  type FeedbackCategory,
} from '@/lib/api'

const categories: Array<{ value: FeedbackCategory; label: string }> = [
  { value: 'bug', label: 'Bug' },
  { value: 'feature_request', label: 'Saran Fitur' },
  { value: 'user_experience', label: 'Pengalaman Penggunaan' },
  { value: 'payment', label: 'Pembayaran' },
  { value: 'other', label: 'Lainnya' },
]

interface FeedbackModalProps {
  isOpen: boolean
  pagePath: string
  onClose: () => void
  onSubmitted: () => void
}

export function FeedbackModal({
  isOpen,
  pagePath,
  onClose,
  onSubmitted,
}: FeedbackModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const submittingRef = useRef(false)
  const [category, setCategory] = useState<FeedbackCategory>('user_experience')
  const [message, setMessage] = useState('')
  const [rating, setRating] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    previousFocusRef.current = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    const firstField = dialogRef.current?.querySelector<HTMLElement>('select, textarea, button')
    window.setTimeout(() => firstField?.focus(), 0)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submittingRef.current) {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), select:not([disabled]), textarea:not([disabled]), input:not([disabled])',
        ),
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
      previousFocusRef.current?.focus()
    }
  }, [isOpen, onClose])

  useEffect(() => {
    submittingRef.current = submitting
  }, [submitting])

  useEffect(() => {
    if (!isOpen) {
      setCategory('user_experience')
      setMessage('')
      setRating('')
      setError(null)
      setSubmitted(false)
      setSubmitting(false)
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cleanedMessage = message.trim()
    if (cleanedMessage.length < 10) {
      setError('Masukan harus berisi minimal 10 karakter.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      await submitFeedback({
        category,
        message: cleanedMessage,
        rating: rating ? Number(rating) : null,
        page_path: pagePath.split('?', 1)[0] || '/',
      })
      setSubmitted(true)
      onSubmitted()
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Masukan belum dapat dikirim. Silakan coba lagi.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="feedback-overlay">
      <div
        ref={dialogRef}
        className="feedback-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        aria-describedby="feedback-description"
      >
        <div className="feedback-head">
          <div>
            <span className="eyebrow">DUKUNGAN PRODUK</span>
            <h2 id="feedback-title">Kirim Masukan</h2>
            <p id="feedback-description">
              Ceritakan bagian yang bermasalah atau perlu diperbaiki.
            </p>
          </div>
          <button
            type="button"
            className="feedback-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup formulir masukan"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="feedback-success" role="status">
            <MessageSquareText size={22} aria-hidden="true" />
            <strong>Masukan sudah diterima.</strong>
            <p>Tim Raytech akan meninjaunya. Jika perlu bantuan langsung, hubungi support@raytech.cloud.</p>
            <button type="button" className="primary-button" onClick={onClose}>
              Tutup
            </button>
          </div>
        ) : (
          <form className="feedback-form" onSubmit={handleSubmit}>
            <label htmlFor="feedback-category">
              Kategori
              <select
                id="feedback-category"
                value={category}
                onChange={(event) => setCategory(event.target.value as FeedbackCategory)}
                disabled={submitting}
              >
                {categories.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </label>

            <label htmlFor="feedback-message">
              Pesan
              <textarea
                id="feedback-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                minLength={10}
                maxLength={2000}
                rows={7}
                required
                disabled={submitting}
                placeholder="Jelaskan apa yang terjadi atau apa yang ingin Anda ubah."
              />
              <span className="feedback-counter">{message.length} / 2000</span>
            </label>

            <label htmlFor="feedback-rating">
              Penilaian (opsional)
              <select
                id="feedback-rating"
                value={rating}
                onChange={(event) => setRating(event.target.value)}
                disabled={submitting}
              >
                <option value="">Tanpa penilaian</option>
                <option value="1">1 dari 5</option>
                <option value="2">2 dari 5</option>
                <option value="3">3 dari 5</option>
                <option value="4">4 dari 5</option>
                <option value="5">5 dari 5</option>
              </select>
            </label>

            {error && <div className="feedback-error" role="alert">{error}</div>}

            <div className="feedback-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={onClose}
                disabled={submitting}
              >
                Batal
              </button>
              <button type="submit" className="primary-button" disabled={submitting}>
                {submitting ? 'Mengirim...' : 'Kirim masukan'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
