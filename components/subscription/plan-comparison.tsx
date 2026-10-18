'use client'

import React from 'react'
import { Check, Minus } from 'lucide-react'
import { COMPARISON_FEATURES } from '@/lib/subscription/plans'
import { ProBadge } from './pro-badge'

export function PlanComparison() {
  return (
    <section className="border border-[var(--line-bright)] bg-[var(--panel)] p-5 md:p-6 rounded-[var(--radius)]">
      <div className="mb-5">
        <span className="font-mono text-[10px] tracking-widest text-[var(--muted)] uppercase block mb-1">
          CAPABILITY MATRIX
        </span>
        <h4 className="text-sm font-medium text-[var(--text)] m-0">
          Compare Plan Features
        </h4>
        <p className="text-xs text-[var(--muted)] m-0 mt-1">
          Detailed technical breakdown between the Free tier and Pro capabilities.
        </p>
      </div>

      <div className="overflow-x-auto -mx-5 md:mx-0 px-5 md:px-0">
        <table className="w-full text-left border-collapse min-w-[540px]">
          <thead>
            <tr className="border-b border-[var(--line-bright)] text-left">
              <th className="py-3 pr-4 font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase w-[50%]">
                Feature
              </th>
              <th className="py-3 px-4 font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase w-[25%] text-center">
                Free
              </th>
              <th className="py-3 pl-4 font-mono text-[10px] tracking-wider text-[var(--cyan)] uppercase w-[25%] text-center">
                Pro
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)] text-xs">
            {COMPARISON_FEATURES.map((item, idx) => (
              <tr
                key={idx}
                className="hover:bg-[var(--panel-2)]/40 transition-colors"
              >
                <td className="py-3.5 pr-4">
                  <div className="flex items-center gap-2">
                    <strong className="text-[var(--text)] font-medium text-xs">
                      {item.name}
                    </strong>
                    {item.highlight && <ProBadge size="xs" variant="outline" />}
                  </div>
                  {item.description && (
                    <span className="block text-[11px] text-[var(--muted)] mt-0.5">
                      {item.description}
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-4 text-center">
                  <FeatureValue value={item.free} isPro={false} />
                </td>

                <td className="py-3.5 pl-4 text-center bg-[var(--cyan)]/[0.02]">
                  <FeatureValue value={item.pro} isPro={true} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function FeatureValue({
  value,
  isPro,
}: {
  value: string | boolean
  isPro: boolean
}) {
  if (typeof value === 'boolean') {
    return value ? (
      <span className="inline-grid place-items-center w-5 h-5 rounded-[2px] bg-[var(--panel-2)] mx-auto border border-[var(--line-bright)]">
        <Check
          size={13}
          className={isPro ? 'text-[var(--cyan)]' : 'text-[var(--muted)]'}
        />
      </span>
    ) : (
      <span className="inline-grid place-items-center w-5 h-5 mx-auto text-[var(--faint)]">
        <Minus size={13} />
      </span>
    )
  }

  return (
    <span
      className={`font-mono text-xs ${
        isPro ? 'text-[var(--cyan)] font-medium' : 'text-[var(--muted)]'
      }`}
    >
      {value}
    </span>
  )
}
