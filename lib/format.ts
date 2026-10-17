export function formatResponseTime(value: number | null | undefined): string {
  if (value == null || isNaN(value)) return '—'
  if (value < 1000) {
    // 17.87 -> 17.9 ms
    return `${Number(value.toFixed(1))} ms`
  }
  // 1042 -> 1.04 s
  return `${(value / 1000).toFixed(2)} s`
}

export function formatRelativeTime(value?: string | null): string {
  if (!value) return '—'
  const time = new Date(value).getTime()
  if (isNaN(time)) return '—'
  const seconds = Math.max(0, Math.floor((Date.now() - time) / 1000))
  if (seconds < 60) return `${seconds} sec ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`
  const days = Math.floor(seconds / 86400)
  if (days < 7) return `${days} days ago`
  return new Date(value).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  })
}

export function formatAbsoluteTime(value?: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  if (isNaN(date.getTime())) return '—'
  return date.toLocaleString([], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function formatTimeWithSeconds(value?: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  if (isNaN(date.getTime())) return '—'
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export function formatNextCheck(
  nextCheckAt?: string | null,
  isActive = true,
): { label: string; tooltip?: string } {
  if (!isActive || !nextCheckAt) {
    return { label: '—' }
  }
  const date = new Date(nextCheckAt)
  const target = date.getTime()
  if (isNaN(target)) return { label: '—' }

  const tooltip = date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })

  const diffSec = Math.floor((target - Date.now()) / 1000)
  if (diffSec <= 0) {
    return { label: 'Due now', tooltip }
  }
  if (diffSec < 60) {
    return { label: `in ${diffSec} sec`, tooltip }
  }
  if (diffSec < 3600) {
    return { label: `in ${Math.floor(diffSec / 60)} min`, tooltip }
  }
  return { label: `in ${Math.floor(diffSec / 3600)} hr`, tooltip }
}

export function formatUptime(value: number | null | undefined): string {
  if (value == null || isNaN(value)) return '—'
  if (value === 100) return '100%'
  return `${Number(value.toFixed(2))}%`
}

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds == null || isNaN(seconds)) return 'Ongoing'
  const s = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(s / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const remSecs = s % 60

  if (hours > 0) {
    return `${hours}h ${mins}m`
  }
  if (mins > 0) {
    return `${mins}m ${remSecs}s`
  }
  return `${remSecs}s`
}

export function formatHostname(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

export function formatSSLExpiry(expiresAt?: string | null): string {
  if (!expiresAt) return '—'
  const date = new Date(expiresAt)
  if (isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatSSLDaysRemaining(expiresAt?: string | null, daysRemaining?: number | null): string {
  if (!expiresAt) {
    if (daysRemaining != null) return `${daysRemaining} days`
    return '—'
  }
  const date = new Date(expiresAt)
  const diffMs = date.getTime() - Date.now()

  if (diffMs <= 0) {
    return 'Expired'
  }

  const hours = Math.floor(diffMs / (1000 * 60 * 60))
  if (hours < 24) {
    return hours <= 1 ? 'Expires in 1 hour' : `Expires in ${hours} hours`
  }

  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  return days === 1 ? '1 day' : `${days} days`
}

export function formatHeartbeatInterval(seconds?: number | null): string {
  if (!seconds) return '—'
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) {
    const mins = Math.round(seconds / 60)
    return mins === 1 ? '1 minute' : `${mins} minutes`
  }
  const hours = Math.round(seconds / 3600)
  return hours === 1 ? '1 hour' : `${hours} hours`
}

export function formatTimeUntil(isoDate?: string | null): string {
  if (!isoDate) return '—'
  const time = new Date(isoDate).getTime()
  if (isNaN(time)) return '—'
  const diffSec = Math.floor((time - Date.now()) / 1000)
  if (diffSec <= 0) {
    const overdueSec = Math.abs(diffSec)
    if (overdueSec < 60) return `${overdueSec}s overdue`
    if (overdueSec < 3600) return `${Math.floor(overdueSec / 60)}m overdue`
    return `${Math.floor(overdueSec / 3600)}h overdue`
  }
  if (diffSec < 60) return `in ${diffSec}s`
  if (diffSec < 3600) return `in ${Math.floor(diffSec / 60)}m`
  return `in ${Math.floor(diffSec / 3600)}h`
}

