'use client'

import React from 'react'
import { Sparkles } from 'lucide-react'

interface ProBadgeProps {
  size?: 'xs' | 'sm' | 'md'
  variant?: 'outline' | 'subtle'
  showIcon?: boolean
  className?: string
  label?: string
}

export function ProBadge({
  size = 'sm',
  variant = 'outline',
  showIcon = false,
  className = '',
  label = 'PRO',
}: ProBadgeProps) {
  const sizeStyles = {
    xs: 'text-[9px] px-1.5 py-0.5 tracking-wider',
    sm: 'text-[10px] px-2 py-0.5 tracking-wider',
    md: 'text-[11px] px-2.5 py-1 tracking-widest',
  }[size]

  const variantStyles = {
    outline:
      'border border-[var(--cyan)]/30 text-[var(--cyan)] bg-[var(--cyan)]/5',
    subtle:
      'border border-[var(--line-bright)] text-[var(--text)] bg-[var(--panel-2)]',
  }[variant]

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono font-medium rounded-[2px] select-none uppercase ${sizeStyles} ${variantStyles} ${className}`}
      title="Pro plan feature preview"
    >
      {showIcon && <Sparkles size={size === 'xs' ? 9 : 11} className="text-[var(--cyan)]" />}
      {label}
    </span>
  )
}
