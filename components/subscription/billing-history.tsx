'use client'

import React from 'react'
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  CreditCard,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import { PaymentTransactionItem } from '@/lib/api'

interface BillingHistoryProps {
  transactions: PaymentTransactionItem[]
  loading: boolean
  error?: string | null
  onRefresh?: () => void
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

function formatPaymentChannel(tx: PaymentTransactionItem): string {
  const parts = [tx.provider, tx.payment_method || tx.payment_channel].filter(Boolean)
  return parts.length > 0 ? parts.join(' • ').toUpperCase() : 'NOT PROVIDED'
}

function StatusBadge({ status }: { status: PaymentTransactionItem['status'] }) {
  switch (status) {
    case 'PAID':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] font-mono text-[10px] tracking-wider uppercase bg-[var(--green)]/10 border border-[var(--green)]/30 text-[var(--green)]">
          <CheckCircle2 size={11} />
          PAID
        </span>
      )
    case 'PENDING':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] font-mono text-[10px] tracking-wider uppercase bg-amber-500/10 border border-amber-500/30 text-amber-400">
          <Clock size={11} className="animate-pulse" />
          PENDING
        </span>
      )
    case 'EXPIRED':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] font-mono text-[10px] tracking-wider uppercase bg-[var(--panel-2)] border border-[var(--line)] text-[var(--muted)]">
          <Clock size={11} />
          EXPIRED
        </span>
      )
    case 'FAILED':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] font-mono text-[10px] tracking-wider uppercase bg-rose-500/10 border border-rose-500/30 text-rose-400">
          <XCircle size={11} />
          FAILED
        </span>
      )
    case 'CANCELED':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] font-mono text-[10px] tracking-wider uppercase bg-[var(--panel-2)] border border-[var(--line)] text-[var(--muted)]">
          <AlertCircle size={11} />
          CANCELED
        </span>
      )
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] font-mono text-[10px] tracking-wider uppercase bg-[var(--panel-2)] border border-[var(--line)] text-[var(--muted)]">
          {status}
        </span>
      )
  }
}

export function BillingHistory({
  transactions,
  loading,
  error,
  onRefresh,
}: BillingHistoryProps) {
  return (
    <section className="border border-[var(--line-bright)] bg-[var(--panel)] p-5 md:p-6 rounded-[var(--radius)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-[var(--line)]">
        <div>
          <span className="font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase block mb-1">
            PAYMENT TRANSACTIONS
          </span>
          <h4 className="text-sm font-medium text-[var(--text)] m-0">
            Billing History
          </h4>
          <p className="text-xs text-[var(--muted)] m-0 mt-0.5">
            Verified payments, order references, and gateway records.
          </p>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--radius)] text-xs text-[var(--muted)] hover:text-[var(--text)] border border-[var(--line-bright)] hover:border-[var(--cyan)]/40 transition-colors bg-transparent cursor-pointer self-start sm:self-auto disabled:opacity-50"
            title="Refresh transaction history"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            <span className="font-mono text-[11px]">Refresh</span>
          </button>
        )}
      </div>

      {error ? (
        <div className="p-4 border border-[#552b35] bg-[#1d1215] text-xs text-[var(--red)] flex flex-col sm:flex-row sm:items-center gap-3" role="alert">
          <span className="flex-1">{error}</span>
          {onRefresh && (
            <button type="button" onClick={onRefresh} className="min-h-11 px-4 border border-[#74404b] text-[var(--text)] bg-transparent hover:bg-white/5">
              Retry history
            </button>
          )}
        </div>
      ) : loading && transactions.length === 0 ? (
        <div className="p-8 text-center text-xs text-[var(--muted)]">
          <RefreshCw size={16} className="animate-spin mx-auto mb-2 text-[var(--cyan)]" />
          <span>Loading billing history...</span>
        </div>
      ) : transactions.length === 0 ? (
        /* Empty State */
        <div className="p-8 text-center rounded-[var(--radius)] border border-dashed border-[var(--line)] bg-[var(--panel-2)]/30">
          <CreditCard size={28} className="mx-auto mb-2.5 text-[var(--muted)]/50" />
          <h5 className="text-xs font-medium text-[var(--text)] m-0 mb-1">
            No payment history yet
          </h5>
          <p className="text-[11px] text-[var(--muted)] m-0 max-w-sm mx-auto">
            When you purchase or renew a Raytech Monitor Pro subscription, your verified transactions and order references will be listed here.
          </p>
        </div>
      ) : (
        /* Table of Transactions */
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--line)] text-[10px] font-mono tracking-wider text-[var(--muted)] uppercase">
                <th className="py-2.5 pr-4 font-normal">Date</th>
                <th className="py-2.5 px-4 font-normal">Order Reference</th>
                <th className="py-2.5 px-4 font-normal">Plan</th>
                <th className="py-2.5 px-4 font-normal text-right">Amount</th>
                <th className="py-2.5 px-4 font-normal">Method</th>
                <th className="py-2.5 pl-4 font-normal text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]/50">
              {transactions.map((tx) => {
                const isPending = tx.status === 'PENDING'
                const canResume = isPending && tx.checkout_url

                return (
                  <tr key={tx.id} className="hover:bg-[var(--panel-2)]/40 transition-colors">
                    {/* Date */}
                    <td className="py-3 pr-4 font-mono text-[11px] text-[var(--muted)] whitespace-nowrap">
                      {formatDate(tx.paid_at || tx.created_at)}
                    </td>

                    {/* Order Reference */}
                    <td className="py-3 px-4 font-mono text-[11px] text-[var(--text)] whitespace-nowrap">
                      <span className="text-[var(--cyan)]/90" title={tx.external_id}>
                        {tx.external_id}
                      </span>
                    </td>

                    {/* Plan */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-[var(--text)] font-medium">
                        {tx.plan === 'pro' ? 'Raytech Monitor Pro' : tx.plan.toUpperCase()}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--muted)] block">
                        30-Day Access
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="py-3 px-4 font-mono text-[11px] text-[var(--text)] text-right whitespace-nowrap">
                      {formatCurrency(tx.amount)}
                    </td>

                    {/* Channel / Provider */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase">
                        {formatPaymentChannel(tx)}
                      </span>
                    </td>

                    {/* Status Badge & Action */}
                    <td className="py-3 pl-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <StatusBadge status={tx.status} />
                        {canResume && (
                          <a
                            href={tx.checkout_url!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--cyan)] hover:underline"
                            title="Continue to Payment"
                          >
                            <span>Resume</span>
                            <ArrowUpRight size={11} />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
