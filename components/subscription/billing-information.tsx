'use client'

import React from 'react'
import { CreditCard, FileText, Info, ShieldCheck } from 'lucide-react'
import { BillingSummary } from '@/lib/subscription/types'

interface BillingInformationProps {
  summary: BillingSummary
}

export function BillingInformation({ summary }: BillingInformationProps) {
  const hasInvoices = summary.invoicesCount && summary.invoicesCount > 0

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
          Payment method, invoicing details, and gateway configuration.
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
            {summary.paymentMethod || 'Xendit Sandbox'}
          </p>
          <span className="text-[11px] text-[var(--muted)] mt-1 block">
            {summary.planId === 'pro'
              ? 'One-time checkout via Xendit (QRIS, VA, E-Wallet).'
              : 'Free tier requires no payment method on file.'}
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
            {summary.billingCycle || '30-Day Pass'}
          </p>
          <span className="text-[11px] text-[var(--muted)] mt-1 block">
            Expiration: {summary.renewalDate || 'None (Free plan)'}
          </span>
        </div>

        <div className="p-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/60">
          <div className="flex items-center gap-2 mb-2 text-[var(--muted)]">
            <FileText size={14} />
            <span className="font-mono text-[10px] uppercase tracking-wider">
              INVOICES &amp; ORDERS
            </span>
          </div>
          <p className="text-xs text-[var(--text)] font-medium m-0">
            {hasInvoices
              ? `${summary.invoicesCount} payment record${summary.invoicesCount! > 1 ? 's' : ''}`
              : 'No invoices yet'}
          </p>
          <span className="text-[11px] text-[var(--muted)] mt-1 block">
            {hasInvoices
              ? 'View transaction details in the billing history table below.'
              : 'Order records will appear below after checkout.'}
          </span>
        </div>
      </div>

      <div className="flex items-start gap-2.5 p-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--panel-2)]/40 text-xs text-[var(--muted)]">
        <ShieldCheck size={15} className="shrink-0 text-[var(--cyan)] mt-0.5" />
        <p className="m-0 leading-relaxed text-[11px]">
          Raytech Monitor currently processes payments through Xendit Sandbox (Test Mode). Payment methods including QRIS, Virtual Accounts (BCA, Mandiri, BNI, BRI), and E-Wallets are supported for simulation. Payments grant 30 days of Pro access without recurring automatic card charges.
        </p>
      </div>
    </section>
  )
}
