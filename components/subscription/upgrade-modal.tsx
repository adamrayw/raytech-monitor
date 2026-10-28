'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  Check,
  Sparkles,
  X,
  ShieldCheck,
  Loader2,
  AlertCircle,
  ArrowUpRight,
  QrCode,
  ExternalLink,
  CheckCircle2,
  Calendar,
} from 'lucide-react'
import { PRO_PLAN } from '@/lib/subscription/plans'
import {
  createCheckoutSession,
  getTransactionStatus,
  getSubscription,
  getBillingTransactions,
  CheckoutSessionResponse,
  SubscriptionResponse,
} from '@/lib/api'

interface UpgradeModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccessRedirect?: (checkoutUrl: string) => void
  onPaymentSuccess?: () => void
  checkoutAllowed?: boolean
}

type ModalStep = 'select' | 'qris' | 'success'

export function UpgradeModal({
  isOpen,
  onClose,
  onPaymentSuccess,
  checkoutAllowed = true,
}: UpgradeModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState<ModalStep>('select')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [duitkuSession, setDuitkuSession] = useState<CheckoutSessionResponse | null>(null)
  const [pollingAttempts, setPollingAttempts] = useState(0)
  const [freshSubscription, setFreshSubscription] = useState<SubscriptionResponse | null>(null)

  // Reset modal state on open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      setStep('select')
      setError(null)
      setLoading(false)
      setDuitkuSession(null)
      setPollingAttempts(0)
      setFreshSubscription(null)
    } else {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !loading) {
        onClose()
      }
    }
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose, loading])

  // Strict Authoritative Polling for Duitku QRIS payment settlement
  // ONLY transitions to success if backend explicitly returns status === 'PAID'.
  // MUST NEVER infer payment success from is_pro_active or local timers!
  useEffect(() => {
    if (step !== 'qris' || !duitkuSession?.transaction_id) return

    let isMounted = true
    const maxPollAttempts = 30 // Poll every 5s for up to 150s (2.5 minutes)

    const timer = setInterval(async () => {
      try {
        const res = await getTransactionStatus(duitkuSession.transaction_id)
        if (!isMounted) return

        setPollingAttempts((prev) => prev + 1)

        // Strict requirement: ONLY res.status === 'PAID' means verified payment!
        if (res.status === 'PAID') {
          clearInterval(timer)
          // Refetch fresh subscription from backend before showing success screen
          try {
            const [subRes] = await Promise.all([
              getSubscription(),
              getBillingTransactions(10, 0),
            ])
            if (isMounted) {
              setFreshSubscription(subRes)
            }
          } catch {
            // Keep default display if transient refetch fails
          }
          if (isMounted) {
            setStep('success')
          }
        } else if (res.status === 'FAILED' || res.status === 'EXPIRED') {
          clearInterval(timer)
          setError(
            res.status === 'EXPIRED'
              ? 'Sesi pembayaran QRIS telah kedaluwarsa. Silakan buat sesi pembayaran baru.'
              : 'Transaksi dibatalkan atau gagal di gateway pembayaran.'
          )
        }
      } catch {
        // Suppress transient network polling glitch without updating state
      }
    }, 5000)

    return () => {
      isMounted = false
      clearInterval(timer)
    }
  }, [step, duitkuSession])

  if (!isOpen) return null

  const handleProceed = async () => {
    setLoading(true)
    setError(null)
    try {
      // Duitku is the only active payment gateway
      const session = await createCheckoutSession('pro', 'duitku', 'SP')
      if (!session || !session.transaction_id) {
        throw new Error('Gagal mendapatkan sesi pembayaran dari gateway Duitku.')
      }
      setDuitkuSession(session)
      setStep('qris')
      setLoading(false)
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Tidak dapat memulai sesi pembayaran. Periksa koneksi Anda dan coba lagi.'
      setError(msg)
      setLoading(false)
    }
  }

  const qrImageUrl = duitkuSession?.qr_string
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
        duitkuSession.qr_string
      )}`
    : null

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose()
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="upgrade-modal-title"
        className="modal max-w-lg p-6 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[#0f1417] shadow-2xl animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--line)]">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="font-mono text-[9px] tracking-widest px-2 py-0.5 rounded-[2px] bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)] uppercase">
                <Sparkles size={9} className="inline mr-1" />
                UPGRADE TO PRO
              </span>
              <span className="font-mono text-[9px] tracking-widest px-2 py-0.5 rounded-[2px] bg-amber-500/10 border border-amber-500/30 text-amber-400 uppercase">
                DUITKU SANDBOX / TEST MODE
              </span>
            </div>
            <h3
              id="upgrade-modal-title"
              className="text-lg font-medium text-[var(--text)] m-0"
            >
              {step === 'select'
                ? 'Langganan Raytech Monitor Pro'
                : step === 'qris'
                ? 'Pembayaran QRIS Duitku Sandbox'
                : 'Pembayaran Berhasil Terverifikasi!'}
            </h3>
            <p className="text-xs text-[var(--muted)] m-0 mt-0.5">
              {step === 'select'
                ? 'Aktifkan kapasitas monitoring penuh untuk sistem produksi Anda.'
                : step === 'qris'
                ? 'Pindai kode QRIS di bawah menggunakan simulator Duitku Sandbox.'
                : 'Langganan Pro Anda telah diperpanjang selama 30 hari.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="p-1 rounded text-[var(--muted)] hover:text-[var(--text)] transition-colors bg-transparent border-0 cursor-pointer disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        {/* STEP 1: Plan Overview & Gateway Details (Duitku Only) */}
        {step === 'select' && (
          <>
            {/* Pricing Summary Banner */}
            <div className="my-5 p-4 rounded-[var(--radius)] border border-[var(--cyan)]/30 bg-[#0d1c22]/50 flex items-baseline justify-between">
              <div>
                <span className="font-mono text-[10px] text-[var(--cyan)] uppercase tracking-wider block">
                  {PRO_PLAN.name} Plan
                </span>
                <span className="text-xs text-[var(--muted)]">
                  Akses Pro 30 hari • Pembayaran sekali bayar tanpa perpanjangan otomatis
                </span>
              </div>
              <div className="text-right">
                <span className="font-mono text-2xl font-medium text-[var(--text)]">
                  {PRO_PLAN.priceDisplay}
                </span>
                <span className="font-mono text-xs text-[var(--muted)] block">
                  / 30 hari
                </span>
              </div>
            </div>

            {/* Gateway Info Banner */}
            <div className="mb-5 p-3 rounded-[var(--radius)] border border-[var(--cyan)]/30 bg-[var(--panel-2)]/60 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--text)]">
                  <QrCode size={14} className="text-[var(--cyan)]" />
                  Metode Pembayaran: QRIS (Duitku)
                </span>
                <span className="font-mono text-[8px] px-1.5 py-0.5 rounded bg-[var(--cyan)]/20 text-[var(--cyan)] uppercase">
                  Official Sandbox
                </span>
              </div>
              <p className="text-[11px] text-[var(--muted)] m-0 leading-relaxed">
                Pembayaran diproses secara instan melalui gateway resmi Duitku. Pindai kode QRIS dengan aplikasi pembayaran atau uji menggunakan simulator resmi Duitku Sandbox.
              </p>
            </div>

            {/* Key Benefits */}
            <div className="mb-5">
              <span className="block font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase mb-2">
                FITUR TERMASUK DALAM PRO
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2 text-[var(--text)]">
                  <Check size={14} className="text-[var(--cyan)] shrink-0" />
                  <span>20 HTTP Monitors</span>
                </div>
                <div className="flex items-center gap-2 text-[var(--text)]">
                  <Check size={14} className="text-[var(--cyan)] shrink-0" />
                  <span>Interval Cek 1 Menit</span>
                </div>
                <div className="flex items-center gap-2 text-[var(--text)]">
                  <Check size={14} className="text-[var(--cyan)] shrink-0" />
                  <span>20 Heartbeat Monitors</span>
                </div>
                <div className="flex items-center gap-2 text-[var(--text)]">
                  <Check size={14} className="text-[var(--cyan)] shrink-0" />
                  <span>5 Halaman Status Publik</span>
                </div>
                <div className="flex items-center gap-2 text-[var(--text)]">
                  <Check size={14} className="text-[var(--cyan)] shrink-0" />
                  <span>Monitoring Sertifikat SSL</span>
                </div>
                <div className="flex items-center gap-2 text-[var(--text)]">
                  <Check size={14} className="text-[var(--cyan)] shrink-0" />
                  <span>Notifikasi Email Seketika</span>
                </div>
              </div>
            </div>

            {/* Sandbox Notice */}
            <div className="mb-5 p-3 rounded-[var(--radius)] border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200 flex items-start gap-2.5">
              <ShieldCheck size={16} className="text-amber-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed text-[11px]">
                <strong className="text-amber-300 block mb-0.5">
                  Sandbox Verification Environment
                </strong>
                <span>
                  Sistem beroperasi dalam mode Sandbox resmi untuk verifikasi merchant Duitku.
                  Tidak ada penarikan dana nyata. Reviewer dapat menguji aliran pembayaran secara penuh.
                </span>
              </div>
            </div>
          </>
        )}

        {/* STEP 2: Duitku QRIS Display & Live Polling */}
        {step === 'qris' && duitkuSession && (
          <div className="my-4 text-center">
            {/* Amount & Order details */}
            <div className="mb-4 p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)] flex items-center justify-between text-xs">
              <div className="text-left">
                <span className="font-mono text-[10px] text-[var(--muted)] block">ORDER ID</span>
                <span className="font-mono text-[11px] text-[var(--cyan)] truncate block max-w-[200px]">
                  {duitkuSession.external_id}
                </span>
              </div>
              <div className="text-right">
                <span className="font-mono text-[10px] text-[var(--muted)] block">TOTAL TAGIHAN</span>
                <span className="font-mono text-sm font-semibold text-[var(--text)]">
                  Rp 49.000
                </span>
              </div>
            </div>

            {/* QR Code container */}
            <div className="p-4 mx-auto max-w-[240px] rounded-[var(--radius)] border-2 border-[var(--cyan)]/40 bg-white shadow-lg mb-4">
              {qrImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrImageUrl}
                  alt="Duitku QRIS Sandbox"
                  className="w-full h-auto block mx-auto"
                />
              ) : (
                <div className="p-6 text-slate-800 font-mono text-xs">
                  <QrCode size={48} className="mx-auto mb-2 text-slate-400" />
                  QRIS Code Ready
                </div>
              )}
            </div>

            {/* Live Polling Indicator */}
            <div className="flex items-center justify-center gap-2 mb-4 text-xs font-mono text-[var(--cyan)]">
              <Loader2 size={13} className="animate-spin" />
              <span>Menunggu pembayaran di Duitku Sandbox...</span>
            </div>

            {/* Simulator Link */}
            <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 text-xs text-left mb-4">
              <p className="m-0 text-[11px] text-[var(--muted)] mb-2">
                <strong className="text-[var(--text)]">Uji Coba Reviewer Duitku:</strong> Buka halaman pembayaran resmi Duitku Sandbox untuk menyelesaikan simulasi pembayaran atau memindai barcode.
              </p>
              <a
                href={duitkuSession.checkout_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)] text-xs font-mono bg-[var(--cyan)] text-[var(--bg)] font-medium hover:bg-[#a5f3fc] transition-colors"
              >
                <span>Buka Simulator Duitku Sandbox</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        )}

        {/* STEP 3: Payment Success Screen with Authoritative Subscription Expiration */}
        {step === 'success' && (
          <div className="my-6 text-center py-2">
            <div className="w-14 h-14 rounded-full bg-[var(--green)]/10 border border-[var(--green)]/30 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={32} className="text-[var(--green)]" />
            </div>
            <h4 className="text-base font-semibold text-[var(--text)] m-0 mb-1">
              Pembayaran Berhasil Terverifikasi!
            </h4>
            <p className="text-xs text-[var(--muted)] m-0 max-w-sm mx-auto mb-4">
              Gateway Duitku telah mengonfirmasi pembayaran Anda. Langganan Pro Anda telah diperpanjang selama 30 hari.
            </p>

            {/* Authoritative Expiration Box */}
            <div className="p-3 rounded-[var(--radius)] border border-[var(--green)]/30 bg-[var(--green)]/10 max-w-xs mx-auto mb-5 text-left">
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--green)] font-semibold mb-1">
                <Calendar size={13} />
                <span>STATUS LANGGANAN: PRO ACTIVE</span>
              </div>
              <div className="text-[11px] text-[var(--text)]">
                <span className="text-[var(--muted)]">Masa Aktif Pro Hingga: </span>
                <strong className="font-mono text-[var(--green)]">
                  {freshSubscription?.current_period_end_wib ||
                    freshSubscription?.current_period_end ||
                    '30 Hari ke Depan'}
                </strong>
              </div>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 rounded-[var(--radius)] border border-[#552b35] bg-[#1d1215] text-xs text-[var(--red)] flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <div className="flex-1">
              <strong>Kendala pembayaran: </strong>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--line)]">
          {step === 'select' && (
            <>
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 rounded-[var(--radius)] text-xs text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line-bright)] bg-transparent transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleProceed}
                disabled={loading || !checkoutAllowed}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius)] text-xs font-mono font-medium transition-colors border-0 ${
                  !checkoutAllowed
                    ? 'bg-[var(--panel-2)] text-[var(--muted)] border border-[var(--line)] cursor-not-allowed opacity-60'
                    : 'text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] cursor-pointer disabled:opacity-75 disabled:cursor-wait'
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Memproses Gateway...</span>
                  </>
                ) : !checkoutAllowed ? (
                  <span>Akses Sandbox Terbatas</span>
                ) : (
                  <>
                    <span>Lanjut ke Pembayaran QRIS</span>
                    <ArrowUpRight size={14} />
                  </>
                )}
              </button>
            </>
          )}

          {step === 'qris' && (
            <>
              <button
                type="button"
                onClick={() => setStep('select')}
                className="px-4 py-2 rounded-[var(--radius)] text-xs text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line-bright)] bg-transparent transition-colors cursor-pointer"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-[var(--radius)] text-xs font-mono bg-[var(--panel-2)] hover:bg-[var(--panel)] text-[var(--text)] border border-[var(--line-bright)] transition-colors cursor-pointer"
              >
                Tutup (Tetap Berjalan di Latar)
              </button>
            </>
          )}

          {step === 'success' && (
            <button
              type="button"
              onClick={() => {
                if (onPaymentSuccess) {
                  onPaymentSuccess()
                } else {
                  onClose()
                }
              }}
              className="px-5 py-2 rounded-[var(--radius)] text-xs font-mono font-medium bg-[var(--green)] text-black hover:bg-[#86efac] transition-colors cursor-pointer border-0"
            >
              Selesai & Buka Dashboard
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
