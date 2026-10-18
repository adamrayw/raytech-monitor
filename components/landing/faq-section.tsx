'use client'

import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const faqs = [
    {
      q: 'Can I start for free?',
      a: 'Yes. Raytech Monitor supports a Free plan intended for basic monitoring. You can start immediately without any upfront commitment or credit card.',
    },
    {
      q: 'Do I need a credit card?',
      a: 'No payment method is required to use the Free plan. You can simply sign in with your Google account and begin monitoring your endpoints right away.',
    },
    {
      q: 'What can I monitor?',
      a: 'You can monitor HTTP/HTTPS websites, REST APIs, SSL/TLS certificate expirations, and scheduled background workers or database backups via heartbeat pings.',
    },
    {
      q: 'Can I share service status publicly?',
      a: 'Yes. Published Public Status Pages can be shared with anyone through a dedicated URL (e.g. /status/your-slug). They show overall availability, component health, and recent incidents.',
    },
    {
      q: 'When will Pro be available?',
      a: 'The Pro tier and automated self-serve billing are currently in final development. Existing accounts will receive early access before public rollout.',
    },
  ]

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  return (
    <section id="faq" className="scroll-mt-20 py-20 px-5 sm:px-8 border-t border-[var(--line)]">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-14">
          <span className="font-mono text-[10px] tracking-widest text-[var(--cyan)] uppercase block mb-2">
            ANSWERS
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text)] m-0">
            Frequently asked questions.
          </h2>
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
                  <span>{faq.q}</span>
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
