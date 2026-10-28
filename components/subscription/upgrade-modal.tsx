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
  Copy,
  Building2,
  Wallet,
  CreditCard,
  Store,
  Smartphone,
  ChevronRight,
} from 'lucide-react'
import { PRO_PLAN } from '@/lib/subscription/plans'
import {
  createCheckoutSession,
  getTransactionStatus,
  getSubscription,
  getBillingTransactions,
  getPaymentMethods,
  CheckoutSessionResponse,
  SubscriptionResponse,
  PaymentMethodItem,
  PaymentMethodsCategory,
} from '@/lib/api'

interface UpgradeModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccessRedirect?: (checkoutUrl: string) => void
  onPaymentSuccess?: () => void
  checkoutAllowed?: boolean
}

type ModalStep = 'select' | 'payment' | 'success'

export function UpgradeModal({
  isOpen,
  onClose,
  onPaymentSuccess,
  checkoutAllowed = true,
}: UpgradeModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState<ModalStep>('select')
  const [loading, setLoading] = useState(false)
  const [loadingMethods, setLoadingMethods] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodItem[]>([])
  const [categories, setCategories] = useState<PaymentMethodsCategory[]>([])
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodItem | null>(null)
  const [providerMode, setProviderMode] = useState<string>('sandbox')
  const [duitkuSession, setDuitkuSession] = useState<CheckoutSessionResponse | null>(null)
  const [copiedVa, setCopiedVa] = useState(false)
  const [freshSubscription, setFreshSubscription] = useState<SubscriptionResponse | null>(null)

  // Reset modal state and load payment methods on open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      setStep('select')
      setError(null)
      setLoading(false)
      setDuitkuSession(null)
      setCopiedVa(false)
      setFreshSubscription(null)

      // Fetch dynamic payment methods from backend
      setLoadingMethods(true)
      getPaymentMethods()
        .then((res) => {
          setPaymentMethods(res.payment_methods || [])
          setCategories(res.categories || [])
          setProviderMode(res.provider_mode || 'sandbox')
          if (res.payment_methods && res.payment_methods.length > 0) {
            // Prefer QRIS ("SP" or "NQ") or first method by default
            const defaultMethod =
              res.payment_methods.find((m) => m.code === 'SP' || m.code === 'NQ') ||
              res.payment_methods[0]
            setSelectedMethod(defaultMethod)
          }
        })
        .catch((err) => {
          loggerFallback(err)
          setError('Gagal memuat metode pembayaran dari gateway. Silakan coba lagi.')
        })
        .finally(() => {
          setLoadingMethods(false)
        })
    } else {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  function loggerFallback(err: unknown) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('Failed to load payment methods:', err)
    }
  }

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

  // Strict Authoritative Polling for Duitku payment settlement
  // ONLY transitions to success if backend explicitly returns status === 'PAID'.
  // MUST NEVER infer payment success from is_pro_active or local timers!
  useEffect(() => {
    if (step !== 'payment' || !duitkuSession?.transaction_id) return

    let isMounted = true

    const timer = setInterval(async () => {
      try {
        const res = await getTransactionStatus(duitkuSession.transaction_id)
        if (!isMounted) return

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
              ? 'Sesi pembayaran telah kedaluwarsa. Silakan pilih metode dan buat sesi baru.'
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
    if (!selectedMethod) {
      setError('Silakan pilih salah satu metode pembayaran terlebih dahulu.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      // Duitku is the only active payment gateway; send chosen method code
      const session = await createCheckoutSession('pro', 'duitku', selectedMethod.code)
      if (!session || !session.transaction_id) {
        throw new Error('Gagal mendapatkan sesi pembayaran dari gateway Duitku.')
      }
      setDuitkuSession(session)
      setStep('payment')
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

  const handleCopyVa = () => {
    if (duitkuSession?.va_number) {
      navigator.clipboard.writeText(duitkuSession.va_number)
      setCopiedVa(true)
      setTimeout(() => setCopiedVa(false), 2500)
    }
  }

  const isSandbox = providerMode === 'sandbox'

  const qrImageUrl = duitkuSession?.qr_string
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
        duitkuSession.qr_string
      )}`
    : null

  // Category Icon Resolver
  const getCategoryIcon = (categoryKey: string) => {
    switch (categoryKey) {
      case 'virtual_account':
        return <Building2 size={14} className="text-[var(--cyan)]" />
      case 'ewallet':
        return <Wallet size={14} className="text-emerald-400" />
      case 'qr':
        return <QrCode size={14} className="text-sky-400" />
      case 'card':
        return <CreditCard size={14} className="text-purple-400" />
      case 'retail':
        return <Store size={14} className="text-amber-400" />
      default:
        return <Smartphone size={14} className="text-[var(--muted)]" />
    }
  }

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
        className="modal max-w-xl p-6 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[#0f1417] shadow-2xl animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--line)]">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="font-mono text-[9px] tracking-widest px-2 py-0.5 rounded-[2px] bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 text-[var(--cyan)] uppercase">
                <Sparkles size={9} className="inline mr-1" />
                UPGRADE TO PRO
              </span>
              {isSandbox && (
                <span className="font-mono text-[9px] tracking-widest px-2 py-0.5 rounded-[2px] bg-amber-500/10 border border-amber-500/30 text-amber-400 uppercase">
                  DUITKU SANDBOX / TEST MODE
                </span>
              )}
            </div>
            <h3
              id="upgrade-modal-title"
              className="text-lg font-medium text-[var(--text)] m-0"
            >
              {step === 'select'
                ? 'Pembayaran Raytech Monitor Pro'
                : step === 'payment'
                ? `Pembayaran ${selectedMethod?.name || 'Pro'}`
                : 'Pembayaran Berhasil Terverifikasi!'}
            </h3>
            <p className="text-xs text-[var(--muted)] m-0 mt-0.5">
              {step === 'select'
                ? 'Pilih metode pembayaran resmi Duitku yang Anda kehendaki.'
                : step === 'payment'
                ? 'Selesaikan pembayaran menggunakan detail instruksi resmi di bawah ini.'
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

        {/* STEP 1: Plan Summary & Payment Method Selector */}
        {step === 'select' && (
          <>
            {/* Pricing Summary Banner */}
            <div className="my-4 p-4 rounded-[var(--radius)] border border-[var(--cyan)]/30 bg-[#0d1c22]/50 flex items-baseline justify-between">
              <div>
                <span className="font-mono text-[10px] text-[var(--cyan)] uppercase tracking-wider block">
                  {PRO_PLAN.name} Plan
                </span>
                <span className="text-xs text-[var(--muted)]">
                  Akses Pro 30 hari • Pembayaran sekali bayar tanpa langganan berulang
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

            {/* Sandbox Notice (Derived dynamically from backend) */}
            {isSandbox && (
              <div className="mb-4 p-3 rounded-[var(--radius)] border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200 flex items-start gap-2.5">
                <ShieldCheck size={16} className="text-amber-400 shrink-0 mt-0.5" />
                <div className="leading-relaxed text-[11px]">
                  <strong className="text-amber-300 block mb-0.5">
                    Transaksi Sandbox / Lingkungan Pengujian
                  </strong>
                  <span>
                    Transaksi ini menggunakan lingkungan pengujian Duitku dan tidak memproses pembayaran nyata. Reviewer dapat menguji alur pembayaran secara penuh menggunakan simulator.
                  </span>
                </div>
              </div>
            )}

            {/* Payment Method Grouped Selector */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase">
                  PILIH METODE PEMBAYARAN
                </span>
                <span className="text-[10px] text-[var(--muted)] font-mono">
                  Gateway: Duitku Resmi
                </span>
              </div>

              {loadingMethods ? (
                <div className="p-8 text-center rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/40">
                  <Loader2 size={20} className="animate-spin text-[var(--cyan)] mx-auto mb-2" />
                  <span className="text-xs text-[var(--muted)]">
                    Memuat saluran pembayaran aktif dari Duitku...
                  </span>
                </div>
              ) : paymentMethods.length === 0 ? (
                <div className="p-4 text-center rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/40 text-xs text-[var(--muted)]">
                  Tidak ada saluran pembayaran yang aktif saat ini. Silakan coba beberapa saat lagi.
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {categories.map((cat) => {
                    const catMethods = paymentMethods.filter((m) => m.category === cat.key)
                    if (catMethods.length === 0) return null

                    return (
                      <div key={cat.key} className="space-y-1.5">
                        <div className="flex items-center gap-1.5 px-1 font-mono text-[10px] text-[var(--muted)] uppercase tracking-wider">
                          {getCategoryIcon(cat.key)}
                          <span>{cat.label}</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {catMethods.map((method) => {
                            const isSelected = selectedMethod?.code === method.code
                            return (
                              <button
                                key={method.code}
                                type="button"
                                onClick={() => setSelectedMethod(method)}
                                className={`flex items-center justify-between p-2.5 rounded-[var(--radius)] text-left transition-all cursor-pointer border ${
                                  isSelected
                                    ? 'bg-[var(--cyan)]/15 border-[var(--cyan)] text-[var(--text)] shadow-sm'
                                    : 'bg-[var(--panel-2)] hover:bg-[var(--panel)] border-[var(--line)] text-[var(--text)]'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  {method.image_url ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={method.image_url}
                                      alt={method.name}
                                      className="w-8 h-5 object-contain rounded bg-white/90 p-0.5 shrink-0"
                                    />
                                  ) : (
                                    <div className="w-8 h-5 rounded bg-white/10 flex items-center justify-center shrink-0 text-[10px] font-mono text-[var(--muted)]">
                                      {method.code}
                                    </div>
                                  )}
                                  <div className="truncate">
                                    <span className="block text-xs font-medium truncate">
                                      {method.name}
                                    </span>
                                    {method.fee > 0 ? (
                                      <span className="text-[10px] text-[var(--muted)] font-mono">
                                        +Biaya Rp {method.fee.toLocaleString('id-ID')}
                                      </span>
                                    ) : (
                                      <span className="text-[10px] text-emerald-400 font-mono">
                                        Bebas Biaya
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="shrink-0 ml-2">
                                  <div
                                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                      isSelected
                                        ? 'border-[var(--cyan)] bg-[var(--cyan)]'
                                        : 'border-[var(--muted)] bg-transparent'
                                    }`}
                                  >
                                    {isSelected && <Check size={10} className="text-black stroke-[3]" />}
                                  </div>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Fitur Termasuk */}
            <div className="mb-4 pt-3 border-t border-[var(--line)]">
              <span className="block font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase mb-2">
                FITUR TERMASUK DALAM PRO
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2 text-[var(--text)]">
                  <Check size={13} className="text-[var(--cyan)] shrink-0" />
                  <span>20 HTTP Monitors</span>
                </div>
                <div className="flex items-center gap-2 text-[var(--text)]">
                  <Check size={13} className="text-[var(--cyan)] shrink-0" />
                  <span>Interval 1 Menit</span>
                </div>
                <div className="flex items-center gap-2 text-[var(--text)]">
                  <Check size={13} className="text-[var(--cyan)] shrink-0" />
                  <span>20 Heartbeat Monitors</span>
                </div>
                <div className="flex items-center gap-2 text-[var(--text)]">
                  <Check size={13} className="text-[var(--cyan)] shrink-0" />
                  <span>Monitoring SSL Otomatis</span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* STEP 2: Multi-Payment Channel Render (VA / QRIS / E-Wallet / Hosted) */}
        {step === 'payment' && duitkuSession && (
          <div className="my-4">
            {/* Order Summary Header */}
            <div className="mb-4 p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)] flex items-center justify-between text-xs">
              <div>
                <span className="font-mono text-[10px] text-[var(--muted)] block">ORDER ID</span>
                <span className="font-mono text-[11px] text-[var(--cyan)] truncate block max-w-[200px]">
                  {duitkuSession.external_id}
                </span>
                <span className="text-[10px] text-[var(--muted)] mt-0.5 block">
                  Metode: <strong className="text-[var(--text)]">{selectedMethod?.name || duitkuSession.payment_method || 'Duitku'}</strong>
                </span>
              </div>
              <div className="text-right">
                <span className="font-mono text-[10px] text-[var(--muted)] block">TOTAL TAGIHAN</span>
                <span className="font-mono text-base font-semibold text-[var(--text)]">
                  Rp {duitkuSession.amount.toLocaleString('id-ID')}
                </span>
                <span className="text-[9px] font-mono text-emerald-400 block">
                  30 Hari Akses Pro
                </span>
              </div>
            </div>

            {/* CHANNEL A: Virtual Account Render */}
            {duitkuSession.va_number ? (
              <div className="p-4 rounded-[var(--radius)] border-2 border-[var(--cyan)]/30 bg-[#0d1c22]/60 mb-4 text-center">
                <span className="font-mono text-[10px] text-[var(--cyan)] uppercase tracking-wider block mb-1">
                  NOMOR VIRTUAL ACCOUNT ({selectedMethod?.name || 'BANK'})
                </span>

                <div className="flex items-center justify-center gap-2 my-2">
                  <span className="font-mono text-2xl font-bold tracking-wider text-[var(--text)] select-all">
                    {duitkuSession.va_number}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyVa}
                    className="p-1.5 rounded bg-[var(--panel-2)] hover:bg-[var(--panel)] border border-[var(--line)] text-xs font-mono text-[var(--text)] inline-flex items-center gap-1 cursor-pointer transition-colors"
                    title="Salin Nomor VA"
                  >
                    <Copy size={13} />
                    <span>{copiedVa ? 'Tersalin!' : 'Salin'}</span>
                  </button>
                </div>

                <p className="text-[11px] text-[var(--muted)] m-0 max-w-md mx-auto leading-relaxed">
                  Transfer tepat sejumlah tagihan ke nomor Virtual Account di atas melalui ATM, Mobile Banking, atau Internet Banking pilihan Anda.
                </p>

                {isSandbox && duitkuSession.checkout_url && (
                  <div className="mt-3 pt-3 border-t border-[var(--cyan)]/20">
                    <a
                      href={duitkuSession.checkout_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)] text-xs font-mono bg-[var(--cyan)] text-[var(--bg)] font-medium hover:bg-[#a5f3fc] transition-colors"
                    >
                      <span>Simulasikan Pembayaran di Duitku Sandbox</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                )}
              </div>
            ) : qrImageUrl ? (
              /* CHANNEL B: QRIS Barcode Render */
              <div className="text-center mb-4">
                <div className="p-4 mx-auto max-w-[240px] rounded-[var(--radius)] border-2 border-[var(--cyan)]/40 bg-white shadow-lg mb-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrImageUrl}
                    alt="Duitku QRIS"
                    className="w-full h-auto block mx-auto"
                  />
                </div>
                <p className="text-[11px] text-[var(--muted)] m-0 mb-3 max-w-sm mx-auto">
                  Pindai kode QRIS di atas menggunakan aplikasi e-wallet (GoPay, OVO, DANA, BCA, ShopeePay) atau uji via simulator.
                </p>
                {isSandbox && duitkuSession.checkout_url && (
                  <a
                    href={duitkuSession.checkout_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius)] text-xs font-mono bg-[var(--cyan)] text-[var(--bg)] font-medium hover:bg-[#a5f3fc] transition-colors"
                  >
                    <span>Buka Simulator Duitku Sandbox</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            ) : (
              /* CHANNEL C: E-Wallet / Card / Hosted Checkout Link */
              <div className="p-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60 text-center mb-4">
                <div className="w-12 h-12 rounded-full bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 flex items-center justify-center mx-auto mb-2 text-[var(--cyan)]">
                  <ExternalLink size={24} />
                </div>
                <h4 className="text-sm font-medium text-[var(--text)] m-0 mb-1">
                  Selesaikan Pembayaran via {selectedMethod?.name || 'Gateway'}
                </h4>
                <p className="text-xs text-[var(--muted)] m-0 max-w-md mx-auto mb-4 leading-relaxed">
                  Silakan buka tautan gateway resmi Duitku untuk mengonfirmasi pembayaran Anda. Status langganan akan diperbarui secara otomatis.
                </p>
                {duitkuSession.checkout_url && (
                  <a
                    href={duitkuSession.checkout_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius)] text-xs font-mono font-medium bg-[var(--cyan)] text-black hover:bg-[#a5f3fc] transition-colors"
                  >
                    <span>Lanjutkan Pembayaran di Duitku</span>
                    <ChevronRight size={14} />
                  </a>
                )}
              </div>
            )}

            {/* Live Authoritative Polling Indicator */}
            <div className="p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/40 flex items-center justify-center gap-2 text-xs font-mono text-[var(--cyan)]">
              <Loader2 size={13} className="animate-spin" />
              <span>Menunggu pembayaran... Status akan diperbarui otomatis setelah Duitku mengonfirmasi.</span>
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
                disabled={loading || !checkoutAllowed || !selectedMethod}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius)] text-xs font-mono font-medium transition-colors border-0 ${
                  !checkoutAllowed || !selectedMethod
                    ? 'bg-[var(--panel-2)] text-[var(--muted)] border border-[var(--line)] cursor-not-allowed opacity-60'
                    : 'text-[var(--bg)] bg-[var(--cyan)] hover:bg-[#a5f3fc] cursor-pointer disabled:opacity-75 disabled:cursor-wait'
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Menghubungi Duitku...</span>
                  </>
                ) : !checkoutAllowed ? (
                  <span>Akses Sandbox Terbatas</span>
                ) : (
                  <>
                    <span>Lanjut ke Pembayaran</span>
                    <ArrowUpRight size={14} />
                  </>
                )}
              </button>
            </>
          )}

          {step === 'payment' && (
            <>
              <button
                type="button"
                onClick={() => setStep('select')}
                className="px-4 py-2 rounded-[var(--radius)] text-xs text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line-bright)] bg-transparent transition-colors cursor-pointer"
              >
                Ganti Metode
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
