'use client'

import React from 'react'
import { CreditCard, FileText, Info } from 'lucide-react'
import { BillingSummary } from '@/lib/subscription/types'

interface BillingInformationProps {
  summary: BillingSummary
}

export function BillingInformation({ summary }: BillingInformationProps) {
  return (
    <section className="border border-[var(--line-bright)] bg-[var(--panel)] p-5 md:p-6 rounded-[var(--radius)]">
      <div className="mb-5">
        <span className="font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase block mb-1">
          ACCOUNT BILLING
        </span>
        <h4 className="text-sm font-medium text-[var(--text)] m-0">
          Billing Information
        </h4>
        <p className="text-xs text-[var(--muted)] m-0 mt-1">
          Payment method, invoicing details, and billing history.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <div className="p-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60">
          <div className="flex items-center gap-2 mb-2 text-[var(--muted)]">
            <CreditCard size={14} />
            <span className="font-mono text-[10px] uppercase tracking-wider">
              PAYMENT METHOD
            </span>
          </div>
          <p className="text-xs text-[var(--text)] font-medium m-0">
            {summary.paymentMethod || 'Not required'}
          </p>
          <span className="text-[11px] text-[var(--muted)] mt-1 block">
            Free tier requires no payment method on file.
          </span>
        </div>

        <div className="p-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60">
          <div className="flex items-center gap-2 mb-2 text-[var(--muted)]">
            <FileText size={14} />
            <span className="font-mono text-[10px] uppercase tracking-wider">
              BILLING CADENCE
            </span>
          </div>
          <p className="text-xs text-[var(--text)] font-medium m-0">
            {summary.billingCycle || 'Not applicable'}
          </p>
          <span className="text-[11px] text-[var(--muted)] mt-1 block">
            Renewal date: {summary.renewalDate || 'None (Free plan)'}
          </span>
        </div>

        <div className="p-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60">
          <div className="flex items-center gap-2 mb-2 text-[var(--muted)]">
            <FileText size={14} />
            <span className="font-mono text-[10px] uppercase tracking-wider">
              INVOICES
            </span>
          </div>
          <p className="text-xs text-[var(--text)] font-medium m-0">
            No invoices yet
          </p>
          <span className="text-[11px] text-[var(--muted)] mt-1 block">
            Receipts and tax invoices will appear here once billing is active.
          </span>
        </div>
      </div>

      <div className="flex items-start gap-2.5 p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/40 text-xs text-[var(--muted)]">
        <Info size={14} className="shrink-0 text-[var(--cyan)] mt-0.5" />
        <p className="m-0 leading-relaxed text-[11px]">
          Raytech Monitor is currently operating on public beta infrastructure. Self-serve payment gateways (Midtrans, Stripe, Virtual Accounts) will be introduced in an upcoming release without interrupting your existing monitors.
        </p>
      </div>
    </section>
  )
}
