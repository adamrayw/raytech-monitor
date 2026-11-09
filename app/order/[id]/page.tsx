'use client'

import React, { useEffect, useState, use } from 'react'
import Link from 'next/link'
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Loader2,
  ExternalLink,
  ArrowLeft,
  Copy,
  Check,
  RefreshCw,
  Sparkles,
  ShieldCheck,
} from 'lucide-react'
import { getOrderStatus, TransactionStatusResponse } from '@/lib/api'
import { PRO_PLAN } from '@/lib/subscription/plans'

interface OrderPageProps {
  params: Promise<{ id: string }>
}

export default function OrderStatusPage({ params }: OrderPageProps) {
  const resolvedParams = use(params)
  const orderId = resolvedParams.id

  const [order, setOrder] = useState<TransactionStatusResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [pollingTimeSeconds, setPollingTimeSeconds] = useState<number>(0)
  const [isTimedOut, setIsTimedOut] = useState<boolean>(false)
  const [copiedId, setCopiedId] = useState<boolean>(false)
  const [isManualChecking, setIsManualChecking] = useState<boolean>(false)

  const MAX_POLLING_SECONDS = 15 * 60 // 15 minutes limit per Task 3 specification

  const fetchStatus = async (isManual = false) => {
    if (isManual) setIsManualChecking(true)
    try {
      const res = await getOrderStatus(orderId)
      setOrder(res)
      setError(null)
    } catch (err) {
      if (!order) {
        setError(
          err instanceof Error
            ? err.message
            : 'Tidak dapat memuat detail pesanan. Periksa ID pesanan Anda.'
        )
      }
    } finally {
      setLoading(false)
      if (isManual) setIsManualChecking(false)
    }
  }

  // Initial load
  useEffect(() => {
    fetchStatus()
  }, [orderId])

  // Polling every 3 seconds while PENDING, stopping after 15 minutes (Task 3 specification)
  useEffect(() => {
    if (!order || order.status !== 'PENDING') return

    const interval = setInterval(() => {
      setPollingTimeSeconds((prev) => {
        const nextTime = prev + 3
        if (nextTime >= MAX_POLLING_SECONDS) {
          setIsTimedOut(true)
          clearInterval(interval)
          return MAX_POLLING_SECONDS
        }
        return nextTime
      })

      fetchStatus()
    }, 3000)

    return () => clearInterval(interval)
  }, [order?.status])

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(true)
    setTimeout(() => setCopiedId(false), 2000)
  }

  const formatRupiah = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID')
  }

  const formatRemainingTime = () => {
    const remaining = Math.max(0, MAX_POLLING_SECONDS - pollingTimeSeconds)
    const minutes = Math.floor(remaining / 60)
    const seconds = remaining % 60
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }

  const activeAmount =
    order?.total_amount || order?.data?.total_amount || order?.amount || PRO_PLAN.priceRaw
  const uniqueCode = order?.unique_code || order?.data?.unique_code || 0
  const checkoutUrl = order?.checkout_url || order?.data?.checkout_url
  const orderExternalId = order?.external_order_id || order?.external_id || orderId

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg">
        {/* Back navigation */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/settings/billing"
            className="inline-flex items-center gap-2 text-xs font-mono text-[var(--muted)] hover:text-[var(--text)] transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Billing</span>
          </Link>

          <span className="font-mono text-[10px] tracking-widest px-2 py-0.5 rounded bg-[var(--cyan)]/10 text-[var(--cyan)] border border-[var(--cyan)]/30 uppercase">
            QRISGATE GATEWAY
          </span>
        </div>

        {/* Card */}
        <div className="rounded-[var(--radius)] border border-[var(--line-bright)] bg-[#0f1417] p-6 shadow-2xl relative overflow-hidden">
          {/* Status Header Badge */}
          {loading ? (
            <div className="p-12 text-center">
              <Loader2 size={28} className="animate-spin text-[var(--cyan)] mx-auto mb-3" />
              <p className="text-xs text-[var(--muted)] font-mono">
                Memuat status transaksi pesanan...
              </p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <AlertTriangle size={36} className="text-amber-400 mx-auto mb-3" />
              <h2 className="text-base font-medium mb-1">Pesanan Tidak Ditemukan</h2>
              <p className="text-xs text-[var(--muted)] mb-6 max-w-sm mx-auto">{error}</p>
              <Link
                href="/settings/billing"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius)] text-xs font-mono bg-[var(--panel-2)] hover:bg-[var(--panel)] border border-[var(--line)] text-[var(--text)] transition-colors"
              >
                Ke Pengaturan Billing
              </Link>
            </div>
          ) : (
            <>
              {/* Order Status Visual Banner */}
              <div className="text-center pb-6 border-b border-[var(--line)]">
                {order?.status === 'PAID' ? (
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-3">
                      <CheckCircle2 size={26} className="text-emerald-400" />
                    </div>
                    <span className="font-mono text-[10px] tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold mb-2">
                      PEMBAYARAN BERHASIL (PAID)
                    </span>
                    <h1 className="text-xl font-medium text-[var(--text)] m-0">
                      Langganan Pro Aktif
                    </h1>
                    <p className="text-xs text-[var(--muted)] mt-1 max-w-sm">
                      Terima kasih! Pembayaran Anda telah terkonfirmasi otomatis melalui QRISGate.
                    </p>
                  </div>
                ) : order?.status === 'EXPIRED' || isTimedOut ? (
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-3">
                      <Clock size={26} className="text-amber-400" />
                    </div>
                    <span className="font-mono text-[10px] tracking-widest px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-semibold mb-2">
                      SESI KEDALUWARSA (EXPIRED)
                    </span>
                    <h1 className="text-xl font-medium text-[var(--text)] m-0">
                      Waktu Pembayaran Habis
                    </h1>
                    <p className="text-xs text-[var(--muted)] mt-1 max-w-sm">
                      Batas waktu 15 menit telah terlewati. Silakan buat pesanan baru.
                    </p>
                  </div>
                ) : order?.status === 'FAILED' || order?.status === 'CANCELED' ? (
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mb-3">
                      <AlertTriangle size={26} className="text-rose-400" />
                    </div>
                    <span className="font-mono text-[10px] tracking-widest px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 font-semibold mb-2">
                      PEMBAYARAN GAGAL
                    </span>
                    <h1 className="text-xl font-medium text-[var(--text)] m-0">
                      Transaksi Dibatalkan
                    </h1>
                    <p className="text-xs text-[var(--muted)] mt-1 max-w-sm">
                      Transaksi gagal atau dibatalkan. Silakan ulangi proses checkout.
                    </p>
                  </div>
                ) : (
                  /* PENDING STATE */
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 flex items-center justify-center mb-3">
                      <Loader2 size={24} className="text-[var(--cyan)] animate-spin" />
                    </div>
                    <span className="font-mono text-[10px] tracking-widest px-2.5 py-0.5 rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)] font-semibold mb-2">
                      MENUNGGU PEMBAYARAN (PENDING)
                    </span>
                    <h1 className="text-xl font-medium text-[var(--text)] m-0">
                      Menunggu Pembayaran
                    </h1>
                    <p className="text-xs text-[var(--muted)] mt-1 max-w-sm">
                      Sistem memeriksa mutasi secara otomatis setiap 3 detik.
                    </p>
                    <div className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded">
                      <Clock size={13} />
                      <span>Sisa Waktu: {formatRemainingTime()}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Information Details */}
              <div className="my-5 space-y-3">
                <div className="p-3.5 rounded-[var(--radius)] bg-[var(--panel-2)]/60 border border-[var(--line)] flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] font-mono text-[var(--muted)] block uppercase">
                      ID PESANAN
                    </span>
                    <span className="font-mono font-medium text-[var(--text)] truncate max-w-[200px] block">
                      {orderExternalId}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(orderExternalId)}
                    className="p-1.5 rounded bg-[var(--panel)] hover:bg-[var(--line)] text-xs font-mono text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center gap-1 transition-colors cursor-pointer border border-[var(--line)]"
                  >
                    {copiedId ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    <span>{copiedId ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>

                <div className="p-3.5 rounded-[var(--radius)] bg-[var(--panel-2)]/60 border border-[var(--line)] flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] font-mono text-[var(--muted)] block uppercase">
                      PAKET LANGGANAN
                    </span>
                    <span className="font-medium text-[var(--text)] block">
                      Raytech Monitor Pro (30 Hari)
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[var(--cyan)] bg-[var(--cyan)]/10 px-2 py-0.5 rounded border border-[var(--cyan)]/30">
                    AKSES PRO
                  </span>
                </div>

                <div className="p-4 rounded-[var(--radius)] bg-[#0d1c22]/70 border border-[var(--cyan)]/30 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-[var(--cyan)] block uppercase tracking-wider">
                      TOTAL TAGIHAN
                    </span>
                    {uniqueCode > 0 ? (
                      <span className="text-[11px] text-[var(--muted)]">
                        Termasuk kode unik <strong className="text-emerald-400 font-mono">Rp {uniqueCode}</strong>
                      </span>
                    ) : (
                      <span className="text-[11px] text-[var(--muted)]">
                        Nominal Rupiah Bersih
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xl font-bold text-[var(--text)] block">
                      {formatRupiah(activeAmount)}
                    </span>
                    <span className="text-[9px] font-mono text-emerald-400">
                      Bebas Biaya Admin
                    </span>
                  </div>
                </div>

                {order?.status === 'PENDING' && !isTimedOut && (
                  <div className="p-3 rounded-[var(--radius)] bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2">
                    <ShieldCheck size={16} className="text-amber-400 shrink-0 mt-0.5" />
                    <span className="text-[11px] leading-relaxed">
                      <strong>Wajib transfer nominal tepat</strong> hingga 3 digit terakhir termasuk kode unik agar pembayaran dicocokkan otomatis oleh QRISGate.
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[var(--line)] space-y-2">
                {order?.status === 'PAID' ? (
                  <Link
                    href="/app"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[var(--radius)] text-xs font-mono font-medium bg-[var(--green)] text-black hover:bg-[#86efac] transition-colors cursor-pointer"
                  >
                    <Sparkles size={14} />
                    <span>Buka Dashboard Monitor</span>
                  </Link>
                ) : order?.status === 'PENDING' && !isTimedOut ? (
                  <>
                    {checkoutUrl && (
                      <a
                        href={checkoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[var(--radius)] text-xs font-mono font-medium bg-[var(--cyan)] text-black hover:bg-[#a5f3fc] transition-colors cursor-pointer"
                      >
                        <span>Buka Halaman Pembayaran QRIS</span>
                        <ExternalLink size={14} />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => fetchStatus(true)}
                      disabled={isManualChecking}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[var(--radius)] text-xs font-mono bg-[var(--panel-2)] hover:bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line)] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw size={12} className={isManualChecking ? 'animate-spin' : ''} />
                      <span>{isManualChecking ? 'Memeriksa...' : 'Periksa Status Pembayaran'}</span>
                    </button>
                  </>
                ) : (
                  <Link
                    href="/settings/billing"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[var(--radius)] text-xs font-mono font-medium bg-[var(--cyan)] text-black hover:bg-[#a5f3fc] transition-colors cursor-pointer"
                  >
                    <span>Buat Pesanan Baru</span>
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

