'use client'

import React, { useState } from 'react'
import { ChevronDown, HelpCircle } from 'lucide-react'

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const faqs = [
    {
      q: 'How does Raytech Monitor detect downtime and outages?',
      a: 'Raytech Monitor runs automated synthetic checks from our dedicated monitoring engine. Each check validates DNS resolution, connects directly to pre-verified public IPs (preventing SSRF and DNS rebinding), measures response time down to milliseconds, and confirms that HTTP response status codes match your expected range (e.g. 200–299). If a target times out or returns an error, an incident is registered immediately.',
    },
    {
      q: 'How do alerts and notifications work?',
      a: 'All accounts receive real-time in-app notification feeds. Pro plan accounts also receive instant email alerts via our verified Resend delivery infrastructure whenever a service goes down, followed by a recovery report as soon as the endpoint is back online.',
    },
    {
      q: 'How does SSL/TLS certificate monitoring work?',
      a: 'For HTTPS monitors on the Pro plan, Raytech Monitor inspects certificate chains on every check. It extracts issuer, subject, serial number, and expiration date. If your certificate expires or is within 14 days of expiration, a proactive warning notification is dispatched.',
    },
    {
      q: 'What is a Heartbeat (Cron) monitor and when should I use it?',
      a: 'Heartbeat monitors are designed for background processes that cannot receive incoming HTTP requests — such as database backup scripts, queue workers, nightly cron jobs, or scheduled ETL pipelines. Raytech generates a unique, secure URL. Your script simply sends an HTTP GET/POST ping upon finishing. If a ping is missed past your interval and grace period, Raytech flags an outage.',
    },
    {
      q: 'How does billing work? Is there an automatic recurring charge?',
      a: 'Raytech Monitor Pro is priced at Rp49.000 for a 30-day access pass. We explicitly use manual renewal — there are NO automatic recurring card debits or surprise subscriptions. Every verified payment adds 30 days to your account. If you renew early, your remaining days are preserved and 30 additional days are accumulated seamlessly.',
    },
    {
      q: 'What happens when my Pro subscription expires?',
      a: 'We perform a safe, non-destructive downgrade. All your monitor configurations, custom settings, and incident history remain saved. Your account transitions to Free quotas (3 HTTP monitors, 1 Heartbeat, 1 Status Page). Your oldest 3 eligible HTTP monitors remain active on 5-minute schedules, while additional monitors are safely paused until you choose to extend Pro.',
    },
    {
      q: 'Can I cancel or request a refund?',
      a: 'Because our 30-day passes do not auto-renew, there is no recurring subscription to cancel. Your paid access remains active through the end of the 30-day window. For billing inquiries, invoice clarifications, or resolving duplicate payment transactions, our support team provides prompt assistance via support@raytech.cloud.',
    },
  ]

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  return (
    <section id="faq" className="scroll-mt-20 py-20 px-5 sm:px-8 border-t border-[var(--line)]">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border border-[var(--cyan)]/30 bg-[var(--cyan)]/5 text-[var(--cyan)] font-mono text-[10px] tracking-widest uppercase mb-3">
            <HelpCircle size={12} />
            <span>FREQUENTLY ASKED QUESTIONS</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] m-0">
            Frequently asked questions.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-2 mb-0">
            Everything you need to know about checks, alerts, SSL, and manual 30-day billing.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx
            return (
              <div
                key={idx}
                className="rounded-[var(--radius)] border border-[var(--line-bright)] bg-[var(--panel)] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-left bg-transparent border-0 cursor-pointer text-xs sm:text-sm font-medium text-[var(--text)] hover:text-[var(--cyan)] transition-colors"
                >
                  <span className="pr-4">{faq.q}</span>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 text-[var(--muted)] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[var(--cyan)]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs text-[var(--muted)] leading-relaxed border-t border-[var(--line)] pt-3 animate-in fade-in duration-150">
                    {faq.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
