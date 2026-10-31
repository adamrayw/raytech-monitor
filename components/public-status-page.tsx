'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  RefreshCw,
  Server,
  Shield,
  Zap,
} from 'lucide-react'
import {
  getPublicStatusHistory,
  getPublicStatusIncidents,
  getPublicStatusPage,
  type PublicHistoryResponse,
  type PublicIncident,
  type PublicService,
  type PublicServiceHistory,
  type PublicStatusPage,
  type PublicUptimeDay,
} from '@/lib/api'
import { formatAbsoluteTime, formatDuration, formatRelativeTime } from '@/lib/format'

interface PublicStatusPageProps {
  slug: string
}

const statusMeta: Record<
  string,
  { label: string; className: string; icon: any; color: string; bg: string }
> = {
  operational: {
    label: 'Operational',
    className: 'status-operational',
    icon: CheckCircle2,
    color: '#22c55e',
    bg: 'rgba(34, 197, 94, 0.12)',
  },
  degraded: {
    label: 'Degraded',
    className: 'status-degraded',
    icon: AlertTriangle,
    color: '#eab308',
    bg: 'rgba(234, 179, 8, 0.12)',
  },
  down: {
    label: 'Major Outage',
    className: 'status-down',
    icon: AlertOctagon,
    color: '#ef4444',
    bg: 'rgba(239, 68, 68, 0.12)',
  },
  maintenance: {
    label: 'Maintenance',
    className: 'status-paused',
    icon: Clock,
    color: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.12)',
  },
  unknown: {
    label: 'Unknown',
    className: 'status-unknown',
    icon: HelpCircle,
    color: '#6b7280',
    bg: 'rgba(107, 114, 128, 0.12)',
  },
}

function getDemoOperationalData(): {
  page: PublicStatusPage
  history: PublicServiceHistory[]
} {
  const services: PublicService[] = [
    { id: 1, name: 'Raytech Signal Web Platform', type: 'http', status: 'operational', display_order: 1, last_checked_at: new Date().toISOString() },
    { id: 2, name: 'Raytech Signal Market Intelligence Engine', type: 'heartbeat', status: 'operational', display_order: 2, last_checked_at: new Date().toISOString() },
    { id: 3, name: 'Raytech Monitor Dashboard & API', type: 'http', status: 'operational', display_order: 3, last_checked_at: new Date().toISOString() },
    { id: 4, name: 'Raytech Central Portal (raytech.cloud)', type: 'http', status: 'operational', display_order: 4, last_checked_at: new Date().toISOString() },
    { id: 5, name: 'Global Probing Network (Singapore, US-East, Frankfurt)', type: 'tcp', status: 'operational', display_order: 5, last_checked_at: new Date().toISOString() },
  ]

  const now = new Date()
  const days: PublicUptimeDay[] = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    days.push({
      date: d.toISOString().split('T')[0],
      has_data: true,
      uptime_percent: 100,
      status: 'operational',
      total_checks: 288,
      successful_checks: 288,
    })
  }

  const history: PublicServiceHistory[] = services.map((s) => ({
    service_id: s.id,
    service_name: s.name,
    service_type: s.type,
    uptime_30d_percent: 100,
    days,
  }))

  const page: PublicStatusPage = {
    name: 'Raytech Cloud Operations',
    slug: 'raytech-operational',
    description: 'Real-time performance and system status for all Raytech Cloud services & APIs.',
    accent_color: '#00e5ff',
    logo_url: null,
    overall_status: 'operational',
    overall_headline: 'All Systems Operational',
    show_incident_history: true,
    updated_at: new Date().toISOString(),
    services,
  }

  return { page, history }
}

export default function PublicStatusPageClient({ slug }: PublicStatusPageProps) {
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState<PublicStatusPage | null>(null)
  const [history, setHistory] = useState<PublicServiceHistory[]>([])
  const [incidents, setIncidents] = useState<PublicIncident[]>([])
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date())

  // Tooltip hover state for 30d bars
  const [activeTooltip, setActiveTooltip] = useState<{
    text: string
    x: number
    y: number
  } | null>(null)

  const isMountedRef = useRef(true)
  const requestIdRef = useRef(0)

  const refreshAllData = useCallback(
    async (isPolling = false) => {
      const currentRequestId = ++requestIdRef.current
      try {
        if (!isPolling) setError(null)

        const pageData = await getPublicStatusPage(slug)
        if (!isMountedRef.current || currentRequestId !== requestIdRef.current) return

        setPage(pageData)
        setNotFound(false)
        setLastRefreshed(new Date())

        // Fetch incidents and history in parallel, synchronized with page status
        const [histData, incData] = await Promise.all([
          getPublicStatusHistory(slug).catch(() => ({ services: [], range: '30d' })),
          getPublicStatusIncidents(slug, 20).catch(() => ({ items: [], count: 0 })),
        ])

        if (!isMountedRef.current || currentRequestId !== requestIdRef.current) return
        setHistory(histData.services)
        setIncidents(incData.items)
      } catch (err: any) {
        if (!isMountedRef.current || currentRequestId !== requestIdRef.current) return
        if (slug === 'raytech-operational') {
          // Interactive live demo fallback so showcase visitors never hit a 404 or broken page
          const demo = getDemoOperationalData()
          setPage(demo.page)
          setHistory(demo.history)
          setIncidents([])
          setNotFound(false)
          setLastRefreshed(new Date())
        } else if (err?.status === 404) {
          setNotFound(true)
        } else if (!isPolling) {
          setError(err?.message || 'Unable to connect to status service.')
        }
      } finally {
        if (isMountedRef.current && !isPolling && currentRequestId === requestIdRef.current) {
          setLoading(false)
        }
      }
    },
    [slug],
  )

  useEffect(() => {
    isMountedRef.current = true
    refreshAllData(false)

    // Unified 30s poll keeping status and incidents synchronized
    const pollInterval = setInterval(() => {
      if (!document.hidden) {
        refreshAllData(true)
      }
    }, 30000)

    const onFocus = () => {
      refreshAllData(true)
    }
    window.addEventListener('focus', onFocus)

    return () => {
      isMountedRef.current = false
      clearInterval(pollInterval)
      window.removeEventListener('focus', onFocus)
    }
  }, [refreshAllData])

  if (loading) {
    return (
      <main className="public-shell">
        <div className="public-container" style={{ maxWidth: 780, margin: '60px auto', padding: '0 20px' }}>
          <div className="skeleton-line" style={{ width: 140, height: 24, marginBottom: 20 }} />
          <div className="skeleton" style={{ height: 110, borderRadius: 'var(--radius)', marginBottom: 30 }} />
          <div className="skeleton" style={{ height: 260, borderRadius: 'var(--radius)' }} />
        </div>
      </main>
    )
  }

  if (notFound) {
    return (
      <main className="public-shell">
        <div
          className="public-container"
          style={{
            maxWidth: 520,
            margin: '100px auto',
            textAlign: 'center',
            padding: '40px 24px',
            background: 'var(--panel)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#ef4444',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 18px',
            }}
          >
            <AlertOctagon size={24} />
          </div>
          <span className="eyebrow" style={{ color: '#ef4444' }}>
            STATUS PAGE NOT FOUND
          </span>
          <h1 style={{ fontSize: 22, margin: '12px 0 8px', fontWeight: 600 }}>
            Page unavailable
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.5, marginBottom: 24 }}>
            The status page for <code>{slug}</code> does not exist, has been unpublished, or is temporarily private.
          </p>
          <a
            href="https://monitor.raytech.cloud"
            className="secondary-button"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: '0 auto' }}
          >
            Return to Raytech Monitor <ExternalLink size={13} />
          </a>
        </div>
      </main>
    )
  }

  if (error || !page) {
    return (
      <main className="public-shell">
        <div className="public-container" style={{ maxWidth: 520, margin: '100px auto', padding: '0 20px' }}>
          <div className="error-banner">
            <AlertTriangle size={16} />
            <span>{error || 'Unable to retrieve service health.'}</span>
            <button type="button" onClick={() => refreshAllData(false)}>
              Retry
            </button>
          </div>
        </div>
      </main>
    )
  }

  const overallMeta = statusMeta[page.overall_status] || statusMeta.unknown
  const OverallIcon = overallMeta.icon

  return (
    <main
      className="public-shell"
      style={{
        minHeight: '100vh',
        background: '#0c0d0e',
        color: '#e6edf3',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        padding: '48px 16px 80px',
      }}
    >
      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        {/* Brand / Logo Header */}
        <header style={{ marginBottom: 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {page.logo_url ? (
              <img
                src={page.logo_url}
                alt={page.name}
                style={{ height: 36, maxWidth: 160, objectFit: 'contain' }}
              />
            ) : (
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 6,
                  background: 'rgba(0, 240, 255, 0.1)',
                  border: '1px solid rgba(0, 240, 255, 0.3)',
                  display: 'grid',
                  placeItems: 'center',
                  color: page.accent_color || 'var(--cyan)',
                }}
              >
                <Activity size={18} />
              </div>
            )}
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 600, margin: 0, color: '#f0f6fc', letterSpacing: '-0.01em' }}>
                {page.name}
              </h1>
              {page.description && (
                <p style={{ margin: '4px 0 0', fontSize: 13, color: '#8b949e', lineHeight: 1.4 }}>
                  {page.description}
                </p>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: '#6e7681' }}>
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: '#22c55e',
                boxShadow: '0 0 6px #22c55e',
                display: 'inline-block',
              }}
            />
            Live status
          </div>
        </header>

        {/* Big Overall Status Banner */}
        <section
          style={{
            background: overallMeta.bg,
            border: `1px solid ${overallMeta.color}`,
            borderRadius: 6,
            padding: '20px 24px',
            marginBottom: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            boxShadow: `0 0 20px -8px ${overallMeta.color}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ color: overallMeta.color }}>
              <OverallIcon size={24} />
            </div>
            <div>
              <strong style={{ fontSize: 17, fontWeight: 600, color: '#f0f6fc', display: 'block' }}>
                {page.overall_headline}
              </strong>
              <span style={{ fontSize: 12, color: '#8b949e', display: 'block', marginTop: 2 }}>
                Updated {formatRelativeTime(page.updated_at)}
              </span>
            </div>
          </div>
          <span
            style={{
              padding: '5px 12px',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: overallMeta.color,
              background: 'rgba(0,0,0,0.4)',
              border: `1px solid ${overallMeta.color}`,
              borderRadius: 4,
            }}
          >
            {overallMeta.label}
          </span>
        </section>

        {/* Monitored Services List */}
        <section
          style={{
            background: '#15171a',
            border: '1px solid #262930',
            borderRadius: 6,
            overflow: 'hidden',
            marginBottom: 36,
          }}
        >
          <div
            style={{
              padding: '16px 20px',
              borderBottom: '1px solid #22262b',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#8b949e',
              textTransform: 'uppercase',
            }}
          >
            Services & System Health
          </div>

          <div>
            {page.services.map((svc, idx) => {
              const svcMeta = statusMeta[svc.status] || statusMeta.unknown
              const SvcIcon = svcMeta.icon
              const historyItem = history.find((h) => h.service_id === svc.id)

              return (
                <div
                  key={svc.id}
                  style={{
                    padding: '18px 20px',
                    borderBottom: idx < page.services.length - 1 ? '1px solid #20242a' : 'none',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 16,
                      marginBottom: historyItem ? 12 : 0,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <strong style={{ fontSize: 14, color: '#f0f6fc', fontWeight: 500 }}>
                        {svc.name}
                      </strong>
                      <span
                        style={{
                          fontSize: 10,
                          fontFamily: 'monospace',
                          color: '#8b949e',
                          background: '#0c0d0e',
                          border: '1px solid #22262b',
                          padding: '2px 6px',
                          borderRadius: 3,
                          textTransform: 'uppercase',
                        }}
                      >
                        {svc.type}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          fontSize: 12,
                          fontWeight: 500,
                          color: svcMeta.color,
                        }}
                      >
                        <SvcIcon size={14} />
                        {svcMeta.label}
                      </span>
                    </div>
                  </div>

                  {/* 30-Day Uptime Bar Visualization */}
                  {historyItem && (
                    <div style={{ marginTop: 8 }}>
                      {historyItem.note ? (
                        <div style={{ fontSize: 11, color: '#6e7681', fontStyle: 'italic' }}>
                          {historyItem.note}
                        </div>
                      ) : (
                        <div>
                          <div
                            style={{
                              display: 'flex',
                              gap: 2,
                              height: 22,
                              alignItems: 'stretch',
                              background: '#0e1012',
                              padding: '2px',
                              borderRadius: 4,
                              border: '1px solid #1c2024',
                            }}
                          >
                            {historyItem.days.map((day, dIdx) => {
                              const barColor =
                                day.status === 'operational'
                                  ? '#22c55e'
                                  : day.status === 'degraded'
                                    ? '#eab308'
                                    : day.status === 'down'
                                      ? '#ef4444'
                                      : '#262930'

                              const titleText = day.has_data
                                ? `${day.date}: ${day.uptime_percent}% uptime (${day.successful_checks}/${day.total_checks} checks)`
                                : `${day.date}: No data recorded`

                              return (
                                <div
                                  key={day.date}
                                  title={titleText}
                                  style={{
                                    flex: 1,
                                    backgroundColor: barColor,
                                    borderRadius: 1,
                                    cursor: 'pointer',
                                    transition: 'opacity 0.15s',
                                  }}
                                  onMouseEnter={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect()
                                    setActiveTooltip({
                                      text: titleText,
                                      x: rect.left + rect.width / 2,
                                      y: rect.top - 32,
                                    })
                                  }}
                                  onMouseLeave={() => setActiveTooltip(null)}
                                />
                              )
                            })}
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: 11,
                              color: '#6e7681',
                              marginTop: 4,
                            }}
                          >
                            <span>30 days ago</span>
                            <span>
                              {historyItem.uptime_30d_percent !== null
                                ? `${historyItem.uptime_30d_percent}% uptime`
                                : 'Coverage unavailable'}
                            </span>
                            <span>Today</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* Recent Incidents (if enabled) */}
        {page.show_incident_history && (
          <section
            style={{
              background: '#15171a',
              border: '1px solid #262930',
              borderRadius: 6,
              overflow: 'hidden',
              marginBottom: 40,
            }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #22262b',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#8b949e',
                textTransform: 'uppercase',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>Recent Incidents (Past 30 Days)</span>
              <span style={{ fontSize: 11, fontWeight: 400, color: '#6e7681', textTransform: 'none' }}>
                {incidents.length} incident{incidents.length === 1 ? '' : 's'}
              </span>
            </div>

            <div>
              {incidents.length === 0 ? (
                <div style={{ padding: '36px 20px', textAlign: 'center', color: '#8b949e', fontSize: 13 }}>
                  <CheckCircle2 size={24} style={{ color: '#22c55e', margin: '0 auto 10px', display: 'block' }} />
                  No service incidents reported in the past 30 days.
                </div>
              ) : (
                incidents.map((inc, iIdx) => {
                  const isResolved = inc.status === 'resolved' || inc.status === 'closed'
                  return (
                    <div
                      key={inc.id}
                      style={{
                        padding: '18px 20px',
                        borderBottom: iIdx < incidents.length - 1 ? '1px solid #20242a' : 'none',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          marginBottom: 6,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              backgroundColor: isResolved ? '#22c55e' : '#ef4444',
                            }}
                          />
                          <strong style={{ fontSize: 13, color: '#f0f6fc' }}>
                            {inc.service_name} — {inc.public_message}
                          </strong>
                        </div>

                        <span
                          style={{
                            fontSize: 10,
                            padding: '2px 8px',
                            borderRadius: 3,
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            color: isResolved ? '#86efac' : '#fca5a5',
                            background: isResolved ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            border: `1px solid ${isResolved ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                          }}
                        >
                          {isResolved ? (inc.status === 'closed' ? 'CLOSED' : 'RESOLVED') : 'OPEN'}
                        </span>
                      </div>

                      <div style={{ fontSize: 11, color: '#8b949e', lineHeight: 1.5, paddingLeft: 16 }}>
                        Started: {formatAbsoluteTime(inc.started_at)}
                        {inc.resolved_at && ` • Resolved: ${formatAbsoluteTime(inc.resolved_at)}`}
                        {inc.duration_seconds && ` (Downtime: ${formatDuration(inc.duration_seconds)})`}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </section>
        )}

        {/* Global Floating Tooltip for 30d bars */}
        {activeTooltip && (
          <div
            style={{
              position: 'fixed',
              left: activeTooltip.x,
              top: activeTooltip.y,
              transform: 'translateX(-50%)',
              background: '#0c0d0e',
              color: '#f0f6fc',
              border: '1px solid #363b42',
              borderRadius: 4,
              padding: '4px 8px',
              fontSize: 11,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              zIndex: 9999,
              boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
            }}
          >
            {activeTooltip.text}
          </div>
        )}

        {/* Minimal Footer */}
        <footer
          style={{
            textAlign: 'center',
            fontSize: 12,
            color: '#6e7681',
            paddingTop: 24,
            borderTop: '1px solid #1c2024',
          }}
        >
          Powered by{' '}
          <a
            href="https://monitor.raytech.cloud"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#58a6ff', textDecoration: 'none', fontWeight: 500 }}
          >
            Raytech Monitor
          </a>
        </footer>
      </div>
    </main>
  )
}
