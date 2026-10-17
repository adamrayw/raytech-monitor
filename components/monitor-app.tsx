'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  Activity,
  Bell,
  Check,
  ChevronRight,
  CircleAlert,
  Clock3,
  ExternalLink,
  LogOut,
  Menu,
  Pause,
  Pencil,
  Plus,
  RefreshCw,
  Server,
  Trash2,
  X,
  Zap,
} from 'lucide-react'
import {
  createMonitor,
  deleteMonitor,
  getApiBaseUrl,
  getIncidents,
  getMonitor,
  getMonitorChecks,
  getMonitorMetrics,
  getMonitors,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  updateMonitor,
  type CreateMonitorPayload,
  type Incident,
  type MetricRange,
  type Monitor,
  type MonitorCheck,
  type MonitorMetrics,
  type MonitorMetricPoint,
  type MonitorStatus,
  type NotificationItem,
  type UpdateMonitorPayload,
  type User,
} from '@/lib/api'
import {
  formatAbsoluteTime,
  formatDuration,
  formatHostname,
  formatNextCheck,
  formatRelativeTime,
  formatResponseTime,
  formatTimeWithSeconds,
  formatUptime,
} from '@/lib/format'

const statusMeta: Record<MonitorStatus, { label: string; className: string }> = {
  operational: { label: 'Operational', className: 'status-operational' },
  degraded: { label: 'Degraded', className: 'status-degraded' },
  down: { label: 'Down', className: 'status-down' },
  paused: { label: 'Paused', className: 'status-paused' },
  unknown: { label: 'Unknown', className: 'status-unknown' },
}

const intervalOptions: [number, string][] = [
  [60, '1 minute'],
  [300, '5 minutes'],
  [600, '10 minutes'],
  [1800, '30 minutes'],
  [3600, '1 hour'],
]

function initials(user?: User | null): string {
  return (user?.name || user?.email || 'R')
    .split(/[ @]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0])
    .join('')
    .toUpperCase()
}

function StatusBadge({ status }: { status?: MonitorStatus }) {
  const meta = statusMeta[status || 'unknown'] || statusMeta.unknown
  return (
    <span className={`status-badge ${meta.className}`}>
      <span className="status-dot" />
      {meta.label}
    </span>
  )
}

function ErrorBanner({
  message,
  retry,
}: {
  message: string
  retry?: () => void
}) {
  return (
    <div className="error-banner">
      <CircleAlert size={16} />
      <span>{message}</span>
      {retry && (
        <button type="button" onClick={retry}>
          Retry
        </button>
      )}
    </div>
  )
}

function Empty({
  title,
  copy,
  action,
}: {
  title: string
  copy: string
  action?: React.ReactNode
}) {
  return (
    <div className="empty-state">
      <div className="empty-mark">
        <Server size={20} />
      </div>
      <h3>{title}</h3>
      <p>{copy}</p>
      {action}
    </div>
  )
}

function SkeletonList() {
  return (
    <div className="skeleton-list">
      <div className="skeleton metrics-skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
    </div>
  )
}

export default function MonitorApp({
  user,
  onLogout,
}: {
  user: User
  onLogout: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileNav, setMobileNav] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notices, setNotices] = useState<NotificationItem[]>([])
  const [unread, setUnread] = useState(0)
  const [noticeToast, setNoticeToast] = useState<NotificationItem | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const knownNoticeIdsRef = useRef<Set<string | number>>(new Set())
  const isInitialNoticeFetchRef = useRef(true)

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg)
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current))
    }, 4000)
  }, [])

  const refreshNotifications = useCallback(async () => {
    try {
      const data = await getNotifications(30)
      const isInitial = isInitialNoticeFetchRef.current

      if (isInitial) {
        knownNoticeIdsRef.current = new Set(data.items.map((n) => n.id))
        isInitialNoticeFetchRef.current = false
      } else {
        const fresh = data.items.find((n) => !knownNoticeIdsRef.current.has(n.id))
        if (fresh) {
          setNoticeToast(fresh)
          // Auto dismiss after 7 seconds
          window.setTimeout(() => {
            setNoticeToast((cur) => (cur?.id === fresh.id ? null : cur))
          }, 7000)
        }
        knownNoticeIdsRef.current = new Set(data.items.map((n) => n.id))
      }

      setNotices(data.items)
      setUnread(data.unread_count)
    } catch {
      // Background polling silent failure
    }
  }, [])

  useEffect(() => {
    refreshNotifications()
    const interval = window.setInterval(() => {
      if (!document.hidden) {
        refreshNotifications()
      }
    }, 45000)

    const onFocus = () => {
      refreshNotifications()
    }
    window.addEventListener('focus', onFocus)

    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', onFocus)
    }
  }, [refreshNotifications])

  const page =
    pathname === '/monitors'
      ? 'monitors'
      : pathname === '/incidents'
        ? 'incidents'
        : pathname.startsWith('/monitors/')
          ? 'detail'
          : 'overview'

  const title =
    page === 'overview'
      ? 'Overview'
      : page === 'monitors'
        ? 'Monitors'
        : page === 'incidents'
          ? 'Incidents'
          : 'Monitor detail'

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <Activity size={17} />
          </div>
          <div>
            <strong>RAYTECH /</strong>
            <span>MONITOR</span>
          </div>
          <button
            type="button"
            className="mobile-close"
            onClick={() => setMobileNav(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav>
          <button
            type="button"
            className={page === 'overview' ? 'active' : ''}
            onClick={() => {
              router.push('/app')
              setMobileNav(false)
            }}
          >
            <Activity size={16} />
            Overview
          </button>
          <button
            type="button"
            className={page === 'monitors' || page === 'detail' ? 'active' : ''}
            onClick={() => {
              router.push('/monitors')
              setMobileNav(false)
            }}
          >
            <Server size={16} />
            Monitors
          </button>
          <button
            type="button"
            className={page === 'incidents' ? 'active' : ''}
            onClick={() => {
              router.push('/incidents')
              setMobileNav(false)
            }}
          >
            <CircleAlert size={16} />
            Incidents
          </button>
        </nav>

        <div className="sidebar-foot">
          <span className="live-line">
            <span className="live-dot" />
            API connected
          </span>
          <span className="version">RAYTECH / MONITOR v0.1</span>
        </div>
      </aside>

      <main className="main-shell">
        <header className="topbar">
          <button
            type="button"
            className="menu-button"
            onClick={() => setMobileNav(true)}
          >
            <Menu size={19} />
          </button>
          <div className="top-title">
            <span className="eyebrow">RAYTECH / MONITOR</span>
            <h1>{title}</h1>
          </div>

          <div className="top-actions">
            <div className="notification-wrap">
              <button
                type="button"
                aria-label="Notifications"
                className={`icon-button ${noticeToast ? 'pulse' : ''}`}
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen)
                  refreshNotifications()
                }}
              >
                <Bell size={18} />
                {unread > 0 && (
                  <span className="notification-count">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <NotificationPanel
                  notices={notices}
                  onRead={async (notice) => {
                    setNotices((items) =>
                      items.map((n) =>
                        n.id === notice.id ? { ...n, is_read: true } : n,
                      ),
                    )
                    setUnread((n) => Math.max(0, n - (notice.is_read ? 0 : 1)))
                    await markNotificationRead(notice.id)
                    if (notice.monitor_id) {
                      router.push(`/monitors/${notice.monitor_id}`)
                      setNotificationsOpen(false)
                    }
                  }}
                  onReadAll={async () => {
                    await markAllNotificationsRead()
                    setNotices((items) =>
                      items.map((n) => ({ ...n, is_read: true })),
                    )
                    setUnread(0)
                  }}
                />
              )}
            </div>

            <div className="user-menu">
              <div className="avatar">
                {user.picture ? (
                  <img src={user.picture} alt="" />
                ) : (
                  initials(user)
                )}
              </div>
              <div className="user-info">
                <span>{user.name || 'Account'}</span>
                <small>{user.email}</small>
              </div>
              <button
                type="button"
                aria-label="Log out"
                className="logout-button"
                onClick={onLogout}
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        {noticeToast && (
          <div className="alert-toast">
            <div className="toast-icon">
              <Zap size={15} />
            </div>
            <div>
              <span className="eyebrow">
                {noticeToast.event_type === 'incident_resolved'
                  ? 'RECOVERED'
                  : 'SERVICE ALERT'}
              </span>
              <strong>{noticeToast.title}</strong>
              <p>{noticeToast.message}</p>
              {noticeToast.monitor_id && (
                <button
                  type="button"
                  style={{
                    color: 'var(--cyan)',
                    background: 'transparent',
                    border: 0,
                    padding: '4px 0 0',
                    fontSize: 11,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    router.push(`/monitors/${noticeToast.monitor_id}`)
                    setNoticeToast(null)
                  }}
                >
                  View monitor →
                </button>
              )}
            </div>
            <button type="button" onClick={() => setNoticeToast(null)}>
              <X size={15} />
            </button>
          </div>
        )}

        {toastMessage && (
          <div className="alert-toast" style={{ borderColor: 'var(--green)' }}>
            <div
              className="toast-icon"
              style={{ color: 'var(--green)', borderColor: 'var(--green)' }}
            >
              <Check size={15} />
            </div>
            <div>
              <span className="eyebrow" style={{ color: 'var(--green)' }}>
                SUCCESS
              </span>
              <strong>{toastMessage}</strong>
            </div>
            <button type="button" onClick={() => setToastMessage(null)}>
              <X size={15} />
            </button>
          </div>
        )}

        <div className="content">
          {page === 'overview' && (
            <Overview router={router} onShowToast={showToast} />
          )}
          {page === 'monitors' && (
            <Monitors router={router} onShowToast={showToast} />
          )}
          {page === 'incidents' && <Incidents />}
          {page === 'detail' && (
            <Detail
              id={pathname.split('/')[2]}
              router={router}
              onShowToast={showToast}
            />
          )}
        </div>
      </main>
    </div>
  )
}

function NotificationPanel({
  notices,
  onRead,
  onReadAll,
}: {
  notices: NotificationItem[]
  onRead: (n: NotificationItem) => void
  onReadAll: () => void
}) {
  return (
    <div className="notification-panel">
      <div className="panel-head">
        <strong>Notifications</strong>
        <button type="button" onClick={onReadAll}>
          Mark all as read
        </button>
      </div>
      {notices.length ? (
        notices.map((n) => (
          <button
            type="button"
            key={n.id}
            className={`notice ${n.is_read ? '' : 'unread'}`}
            onClick={() => onRead(n)}
          >
            <span className="notice-indicator" />
            <span>
              <strong>{n.title}</strong>
              <small>{n.message}</small>
              <em>{formatRelativeTime(n.created_at)}</em>
            </span>
          </button>
        ))
      ) : (
        <p className="panel-empty">No notifications</p>
      )}
    </div>
  )
}

function useMonitors(pollIntervalMs = 45000) {
  const [data, setData] = useState<Monitor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (isPolling = false) => {
    if (!isPolling) setLoading(true)
    try {
      const response = await getMonitors()
      setData(response.items || [])
      setError('')
    } catch {
      if (!isPolling) {
        setError('Unable to reach Raytech Monitor API.')
      }
    } finally {
      if (!isPolling) setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        load(true)
      }
    }, pollIntervalMs)

    const onFocus = () => load(true)
    window.addEventListener('focus', onFocus)

    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [load, pollIntervalMs])

  return { data, loading, error, load, setData }
}

function Summary({ monitors }: { monitors: Monitor[] }) {
  const counts = useMemo(
    () => ({
      total: monitors.length,
      operational: monitors.filter((m) => m.status === 'operational').length,
      degraded: monitors.filter((m) => m.status === 'degraded').length,
      down: monitors.filter((m) => m.status === 'down').length,
    }),
    [monitors],
  )

  return (
    <div className="metrics">
      {[
        ['MONITORS', counts.total, ''],
        ['OPERATIONAL', counts.operational, 'green'],
        ['DEGRADED', counts.degraded, 'amber'],
        ['DOWN', counts.down, 'red'],
      ].map(([label, value, tone]) => (
        <div className={`metric ${tone}`} key={String(label)}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  )
}

function MonitorRow({
  monitor,
  onClick,
}: {
  monitor: Monitor
  onClick: () => void
}) {
  const nextCheck = formatNextCheck(monitor.next_check_at, monitor.is_active)

  return (
    <button type="button" className="monitor-row" onClick={onClick}>
      <div className="monitor-name">
        <StatusBadge status={monitor.status} />
        <strong>{monitor.name}</strong>
        <span>{formatHostname(monitor.url)}</span>
      </div>
      <span className="mono">{monitor.last_http_status ?? '—'}</span>
      <span className="mono">{formatResponseTime(monitor.last_response_ms)}</span>
      <span className="muted" title={nextCheck.tooltip}>
        {monitor.status === 'unknown'
          ? 'Waiting for first check'
          : formatRelativeTime(monitor.last_checked_at)}
      </span>
      <ChevronRight size={16} className="row-chevron" />
    </button>
  )
}

function Overview({
  router,
  onShowToast,
}: {
  router: ReturnType<typeof useRouter>
  onShowToast: (msg: string) => void
}) {
  const { data, loading, error, load } = useMonitors(45000)
  const [modal, setModal] = useState(false)

  const state = data.some((m) => m.status === 'down')
    ? 'Service disruption detected'
    : data.some((m) => m.status === 'degraded')
      ? 'Some services are degraded'
      : 'All systems operational'

  const handleCreate = async (
    payload: CreateMonitorPayload | UpdateMonitorPayload,
  ) => {
    await createMonitor(payload as CreateMonitorPayload)
    setModal(false)
    await load()
    onShowToast('Monitor created')
  }

  return (
    <section className="page-section">
      <div className="page-intro">
        <div>
          <span className="eyebrow">SYSTEM HEALTH</span>
          <h2>Current health across your monitored services.</h2>
        </div>
        <button
          type="button"
          className="primary-button"
          onClick={() => setModal(true)}
        >
          <Plus size={16} />
          Add monitor
        </button>
      </div>

      {error && <ErrorBanner message={error} retry={() => load()} />}

      {loading ? (
        <SkeletonList />
      ) : (
        <>
          <Summary monitors={data} />
          {data.length > 0 && (
            <div className="system-state">
              <span
                className={`state-dot ${
                  state.includes('disruption')
                    ? 'down'
                    : state.includes('degraded')
                      ? 'degraded'
                      : ''
                }`}
              />
              <span>{state}</span>
            </div>
          )}

          <div className="section-heading">
            <h3>Services</h3>
            <span>{data.length} monitored</span>
          </div>

          {data.length ? (
            <div className="monitor-list">
              {data.map((m) => (
                <MonitorRow
                  key={m.id}
                  monitor={m}
                  onClick={() => router.push(`/monitors/${m.id}`)}
                />
              ))}
            </div>
          ) : (
            <Empty
              title="No monitors yet."
              copy="Add your first website or API endpoint to start monitoring."
              action={
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setModal(true)}
                >
                  <Plus size={15} />
                  Add monitor
                </button>
              }
            />
          )}
        </>
      )}

      {modal && (
        <MonitorForm
          monitor={null}
          onClose={() => setModal(false)}
          onSave={handleCreate}
        />
      )}
    </section>
  )
}

function Monitors({
  router,
  onShowToast,
}: {
  router: ReturnType<typeof useRouter>
  onShowToast: (msg: string) => void
}) {
  const { data, loading, error, load } = useMonitors(45000)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Monitor | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('add')) {
        setModal(true)
      }
    }
  }, [])

  const save = async (payload: CreateMonitorPayload | UpdateMonitorPayload) => {
    if (editing) {
      await updateMonitor(editing.id, payload)
      onShowToast('Monitor updated')
    } else {
      await createMonitor(payload as CreateMonitorPayload)
      onShowToast('Monitor created')
    }
    setModal(false)
    setEditing(null)
    await load()
  }

  return (
    <section className="page-section">
      <div className="page-intro">
        <div>
          <span className="eyebrow">ENDPOINTS</span>
          <h2>Monitors</h2>
          <p>Track uptime and response health across your services.</p>
        </div>
        <button
          type="button"
          className="primary-button"
          onClick={() => {
            setEditing(null)
            setModal(true)
          }}
        >
          <Plus size={16} />
          Add monitor
        </button>
      </div>

      {error && <ErrorBanner message={error} retry={() => load()} />}

      {loading ? (
        <SkeletonList />
      ) : data.length ? (
        <div className="table-wrap">
          <div className="table-head">
            <span>STATUS / NAME</span>
            <span>HTTP</span>
            <span>RESPONSE</span>
            <span>LAST CHECKED</span>
            <span />
          </div>
          {data.map((m) => (
            <MonitorRow
              key={m.id}
              monitor={m}
              onClick={() => router.push(`/monitors/${m.id}`)}
            />
          ))}
        </div>
      ) : (
        <Empty
          title="No monitors yet."
          copy="Add your first website or API endpoint to start monitoring."
          action={
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setEditing(null)
                setModal(true)
              }}
            >
              <Plus size={15} />
              Add monitor
            </button>
          }
        />
      )}

      {modal && (
        <MonitorForm
          monitor={editing}
          onClose={() => {
            setModal(false)
            setEditing(null)
          }}
          onSave={save}
        />
      )}
    </section>
  )
}

function MonitorForm({
  monitor,
  onClose,
  onSave,
}: {
  monitor: Monitor | null
  onClose: () => void
  onSave: (payload: CreateMonitorPayload | UpdateMonitorPayload) => Promise<unknown>
}) {
  const [name, setName] = useState(monitor?.name || '')
  const [url, setUrl] = useState(monitor?.url || '')
  const [interval, setIntervalValue] = useState(monitor?.interval_seconds || 300)
  const [timeout, setTimeoutValue] = useState(monitor?.timeout_seconds || 10)
  const [min, setMin] = useState(monitor?.expected_status_min || 200)
  const [max, setMax] = useState(monitor?.expected_status_max || 299)
  const [threshold, setThreshold] = useState(monitor?.degraded_threshold_ms || 1500)
  const [advanced, setAdvanced] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submitting) return

    const trimmedName = name.trim()
    const trimmedUrl = url.trim()

    if (!trimmedName) {
      setError('Monitor name is required.')
      return
    }
    if (!trimmedUrl || !/^https?:\/\//i.test(trimmedUrl)) {
      setError('Please enter a valid URL starting with http:// or https://')
      return
    }
    if (interval < 60) {
      setError('Interval must be at least 60 seconds.')
      return
    }
    if (timeout < 1 || timeout > 30) {
      setError('Timeout must be between 1 and 30 seconds.')
      return
    }
    if (min < 100 || max > 599 || min > max) {
      setError('Expected status codes must be between 100 and 599 (min <= max).')
      return
    }
    if (threshold <= 0) {
      setError('Degraded response threshold must be greater than 0 ms.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await onSave({
        name: trimmedName,
        url: trimmedUrl,
        interval_seconds: interval,
        timeout_seconds: timeout,
        expected_status_min: min,
        expected_status_max: max,
        degraded_threshold_ms: threshold,
      })
      onClose()
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to save monitor. Please check values and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && !submitting && onClose()}
    >
      <form className="modal" onSubmit={submit}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">
              {monitor ? 'EDIT MONITOR' : 'NEW MONITOR'}
            </span>
            <h3>{monitor ? 'Edit monitor' : 'Add monitor'}</h3>
          </div>
          <button
            type="button"
            className="icon-button"
            disabled={submitting}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        {error && <ErrorBanner message={error} />}

        <label>
          Monitor name
          <input
            value={name}
            disabled={submitting}
            onChange={(e) => setName(e.target.value)}
            placeholder="Raytech Monitor API"
          />
        </label>

        <label>
          URL
          <input
            value={url}
            disabled={submitting}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://api.monitor.raytech.cloud/health"
          />
        </label>

        <label>
          Check interval
          <select
            value={interval}
            disabled={submitting}
            onChange={(e) => setIntervalValue(Number(e.target.value))}
          >
            {intervalOptions.map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="advanced-toggle"
          onClick={() => setAdvanced(!advanced)}
        >
          {advanced ? 'Hide' : 'Show'} advanced settings{' '}
          <ChevronRight size={15} className={advanced ? 'rotate' : ''} />
        </button>

        {advanced && (
          <div className="advanced-grid">
            <label>
              Timeout (sec)
              <input
                type="number"
                min="1"
                max="30"
                disabled={submitting}
                value={timeout}
                onChange={(e) => setTimeoutValue(Number(e.target.value))}
              />
            </label>
            <label>
              Expected HTTP min
              <input
                type="number"
                min="100"
                max="599"
                disabled={submitting}
                value={min}
                onChange={(e) => setMin(Number(e.target.value))}
              />
            </label>
            <label>
              Expected HTTP max
              <input
                type="number"
                min="100"
                max="599"
                disabled={submitting}
                value={max}
                onChange={(e) => setMax(Number(e.target.value))}
              />
            </label>
            <label>
              Degraded after (ms)
              <input
                type="number"
                min="1"
                disabled={submitting}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
              />
            </label>
          </div>
        )}

        <div className="modal-foot">
          <button
            type="button"
            className="secondary-button"
            disabled={submitting}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="primary-button"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? monitor
                ? 'Saving...'
                : 'Creating...'
              : monitor
                ? 'Save changes'
                : 'Create monitor'}
          </button>
        </div>
      </form>
    </div>
  )
}

function ResponseTimeChart({
  points,
}: {
  points: MonitorMetricPoint[]
}) {
  const [hoveredPoint, setHoveredPoint] = useState<MonitorMetricPoint | null>(null)
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null)

  const validPoints = useMemo(
    () => points.filter((p) => p.avg_response_ms != null),
    [points],
  )

  if (!points.length || !validPoints.length) {
    return (
      <div
        className="empty-state"
        style={{ padding: '36px 20px', borderStyle: 'solid' }}
      >
        <div
          className="empty-mark"
          style={{ width: 34, height: 34, margin: '0 auto 12px' }}
        >
          <Clock3 size={17} />
        </div>
        <h4 style={{ margin: '0 0 6px', fontSize: 14, fontWeight: 500 }}>
          Waiting for monitoring data.
        </h4>
        <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>
          Metrics will appear after Raytech Monitor completes several checks.
        </p>
      </div>
    )
  }

  const values = validPoints.map((p) => p.avg_response_ms as number)
  const maxVal = Math.max(10, Math.ceil(Math.max(...values) * 1.2))
  const minVal = 0

  const width = 640
  const height = 180
  const padLeft = 45
  const padRight = 15
  const padTop = 15
  const padBottom = 25
  const chartWidth = width - padLeft - padRight
  const chartHeight = height - padTop - padBottom

  const coords = points.map((p, i) => {
    const x =
      padLeft +
      (points.length > 1
        ? (i / (points.length - 1)) * chartWidth
        : chartWidth / 2)
    const y =
      p.avg_response_ms != null
        ? padTop +
          chartHeight -
          ((p.avg_response_ms - minVal) / (maxVal - minVal)) * chartHeight
        : null
    return { ...p, x, y }
  })

  let pathD = ''
  let currentSegmentStarted = false

  coords.forEach((pt) => {
    if (pt.y != null) {
      if (!currentSegmentStarted) {
        pathD += `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)} `
        currentSegmentStarted = true
      } else {
        pathD += `L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)} `
      }
    } else {
      currentSegmentStarted = false
    }
  })

  const ticks = [0, 0.33, 0.66, 1].map((ratio) => {
    const val = minVal + ratio * (maxVal - minVal)
    const y = padTop + chartHeight - ratio * chartHeight
    return { val, y }
  })

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const mouseX = ((e.clientX - rect.left) / rect.width) * width
    let closest = coords[0]
    let minDist = Math.abs(coords[0].x - mouseX)
    coords.forEach((pt) => {
      const dist = Math.abs(pt.x - mouseX)
      if (dist < minDist) {
        minDist = dist
        closest = pt
      }
    })
    if (closest) {
      setHoveredPoint(closest)
      const ratioX = (closest.x / width) * 100
      const ratioY = ((closest.y ?? padTop + chartHeight / 2) / height) * 100
      setHoverPos({ x: ratioX, y: ratioY })
    }
  }

  const handleMouseLeave = () => {
    setHoveredPoint(null)
    setHoverPos(null)
  }

  return (
    <div className="chart-card">
      <div className="chart-wrapper">
        <svg
          className="chart-svg"
          viewBox={`0 0 ${width} ${height}`}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {ticks.map((t, i) => (
            <g key={i}>
              <line
                x1={padLeft}
                y1={t.y}
                x2={width - padRight}
                y2={t.y}
                stroke="var(--line)"
                strokeDasharray="2 3"
              />
              <text
                x={padLeft - 8}
                y={t.y + 3}
                fill="var(--faint)"
                fontSize="9"
                fontFamily="monospace"
                textAnchor="end"
              >
                {t.val >= 1000 ? `${(t.val / 1000).toFixed(1)}s` : `${Math.round(t.val)}ms`}
              </text>
            </g>
          ))}

          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke="var(--cyan)"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {coords.map((pt, i) =>
            pt.y != null ? (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={hoveredPoint?.timestamp === pt.timestamp ? 4 : 2}
                fill={hoveredPoint?.timestamp === pt.timestamp ? '#fff' : 'var(--cyan)'}
                stroke="var(--bg)"
                strokeWidth="1"
              />
            ) : null,
          )}

          {hoveredPoint && hoverPos && (
            <line
              x1={(hoverPos.x / 100) * width}
              y1={padTop}
              x2={(hoverPos.x / 100) * width}
              y2={padTop + chartHeight}
              stroke="var(--line-bright)"
              strokeDasharray="2 2"
            />
          )}

          {points.length > 0 && (
            <>
              <text
                x={padLeft}
                y={height - 6}
                fill="var(--faint)"
                fontSize="9"
                fontFamily="monospace"
                textAnchor="start"
              >
                {new Date(points[0].timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                })}
              </text>
              {points.length > 2 && (
                <text
                  x={padLeft + chartWidth / 2}
                  y={height - 6}
                  fill="var(--faint)"
                  fontSize="9"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {new Date(
                    points[Math.floor(points.length / 2)].timestamp,
                  ).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  })}
                </text>
              )}
              <text
                x={width - padRight}
                y={height - 6}
                fill="var(--faint)"
                fontSize="9"
                fontFamily="monospace"
                textAnchor="end"
              >
                {new Date(points[points.length - 1].timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                })}
              </text>
            </>
          )}
        </svg>

        {hoveredPoint && hoverPos && (
          <div
            className="chart-tooltip"
            style={{
              left: `${hoverPos.x}%`,
              top: `${Math.max(12, hoverPos.y)}%`,
            }}
          >
            <span className="chart-tooltip-time">
              {new Date(hoveredPoint.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false,
              })}
            </span>
            <span className="chart-tooltip-val">
              {formatResponseTime(hoveredPoint.avg_response_ms)}
            </span>
            <span className="chart-tooltip-meta">
              {hoveredPoint.success_rate_percent != null
                ? `${hoveredPoint.success_rate_percent}% successful`
                : 'No checks'}{' '}
              ({hoveredPoint.checks} checks)
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

function Detail({
  id,
  router,
  onShowToast,
}: {
  id: string
  router: ReturnType<typeof useRouter>
  onShowToast: (msg: string) => void
}) {
  const [monitor, setMonitor] = useState<Monitor | null>(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  // v0.1 Performance Metrics
  const [range, setRange] = useState<MetricRange>('24h')
  const [metrics, setMetrics] = useState<MonitorMetrics | null>(null)
  const [metricsLoading, setMetricsLoading] = useState(true)
  const [metricsError, setMetricsError] = useState('')

  // v0.1 Recent Checks
  const [checks, setChecks] = useState<MonitorCheck[]>([])
  const [checksLoading, setChecksLoading] = useState(true)
  const [checksError, setChecksError] = useState('')

  // v0.1 Incidents for this monitor
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [incidentsLoading, setIncidentsLoading] = useState(true)
  const [incidentsError, setIncidentsError] = useState('')

  // Load core monitor details
  const loadMonitor = useCallback(async (isPolling = false) => {
    if (!isPolling) setError('')
    try {
      const data = await getMonitor(id)
      setMonitor(data)
    } catch {
      if (!isPolling) {
        setError('Unable to reach Raytech Monitor API.')
      }
    }
  }, [id])

  // Load metrics
  const loadMetrics = useCallback(
    async (targetRange: MetricRange = range) => {
      setMetricsLoading(true)
      setMetricsError('')
      try {
        const res = await getMonitorMetrics(id, targetRange)
        setMetrics(res)
      } catch {
        setMetricsError('Unable to load performance metrics.')
      } finally {
        setMetricsLoading(false)
      }
    },
    [id, range],
  )

  // Load recent checks
  const loadChecks = useCallback(async () => {
    setChecksLoading(true)
    setChecksError('')
    try {
      const res = await getMonitorChecks(id, 30)
      setChecks(res.items || [])
    } catch {
      setChecksError('Unable to load recent checks.')
    } finally {
      setChecksLoading(false)
    }
  }, [id])

  // Load incidents for this monitor
  const loadIncidents = useCallback(async () => {
    setIncidentsLoading(true)
    setIncidentsError('')
    try {
      const res = await getIncidents({ monitorId: id, limit: 10 })
      setIncidents(res.items || [])
    } catch {
      setIncidentsError('Unable to load incident history.')
    } finally {
      setIncidentsLoading(false)
    }
  }, [id])

  // Initial mount load
  useEffect(() => {
    loadMonitor()
    loadMetrics(range)
    loadChecks()
    loadIncidents()
  }, [loadMonitor, loadMetrics, loadChecks, loadIncidents, range])

  // Polling: monitor status every 30s, metrics & checks & incidents every 60s
  useEffect(() => {
    const statusTimer = window.setInterval(() => {
      if (!document.hidden) {
        loadMonitor(true)
      }
    }, 30000)

    const fullTimer = window.setInterval(() => {
      if (!document.hidden) {
        loadMetrics(range)
        loadChecks()
        loadIncidents()
      }
    }, 60000)

    const onFocus = () => {
      loadMonitor(true)
      loadMetrics(range)
      loadChecks()
      loadIncidents()
    }
    window.addEventListener('focus', onFocus)

    return () => {
      clearInterval(statusTimer)
      clearInterval(fullTimer)
      window.removeEventListener('focus', onFocus)
    }
  }, [loadMonitor, loadMetrics, loadChecks, loadIncidents, range])

  if (error) {
    return (
      <section className="page-section">
        <ErrorBanner message={error} retry={() => loadMonitor()} />
      </section>
    )
  }

  if (!monitor) {
    return (
      <section className="page-section">
        <SkeletonList />
      </section>
    )
  }

  const patch = async (payload: UpdateMonitorPayload) => {
    setUpdatingStatus(true)
    try {
      const updated = await updateMonitor(id, payload)
      setMonitor(updated)
      if (typeof payload.is_active === 'boolean') {
        onShowToast(payload.is_active ? 'Monitor resumed' : 'Monitor paused')
      } else {
        onShowToast('Monitor updated')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update monitor.')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const remove = async () => {
    if (
      !window.confirm(
        `Delete "${monitor.name}"?\n\nThis monitor and its monitoring history will be permanently removed.`,
      )
    ) {
      return
    }

    setDeleting(true)
    try {
      await deleteMonitor(id)
      onShowToast('Monitor deleted')
      router.push('/monitors')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to delete monitor.')
      setDeleting(false)
    }
  }

  const nextCheck = formatNextCheck(monitor.next_check_at, monitor.is_active)

  return (
    <section className="page-section">
      <button
        type="button"
        className="back-link"
        onClick={() => router.push('/monitors')}
      >
        ← Back to monitors
      </button>

      {/* Header */}
      <div className="detail-head">
        <div>
          <span className="eyebrow">
            MONITOR / {String(monitor.id).slice(0, 8)}
          </span>
          <h2>{monitor.name}</h2>
          <a href={monitor.url} target="_blank" rel="noreferrer">
            {monitor.url}
            <ExternalLink size={13} />
          </a>
        </div>
        <StatusBadge status={monitor.status} />
      </div>

      {/* Actions */}
      <div className="detail-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={() => setEditing(true)}
        >
          <Pencil size={15} />
          Edit
        </button>
        <button
          type="button"
          className="secondary-button"
          disabled={updatingStatus}
          onClick={() => patch({ is_active: !monitor.is_active })}
        >
          {monitor.is_active ? <Pause size={15} /> : <RefreshCw size={15} />}
          {updatingStatus
            ? 'Updating...'
            : monitor.is_active
              ? 'Pause monitor'
              : 'Resume monitor'}
        </button>
        <button
          type="button"
          className="danger-button"
          onClick={remove}
          disabled={deleting}
        >
          <Trash2 size={15} />
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>

      {/* Current Status | Configuration */}
      <div className="detail-grid">
        <div className="detail-block">
          <span className="eyebrow">CURRENT STATUS</span>
          <strong className="big-status">
            <span
              className={`state-dot ${
                monitor.status === 'down'
                  ? 'down'
                  : monitor.status === 'degraded'
                    ? 'degraded'
                    : ''
              }`}
            />
            {statusMeta[monitor.status]?.label || 'Unknown'}
          </strong>

          <div className="snapshot-grid">
            <div>
              <span>HTTP status</span>
              <strong>{monitor.last_http_status ?? '—'}</strong>
            </div>
            <div>
              <span>Response time</span>
              <strong>{formatResponseTime(monitor.last_response_ms)}</strong>
            </div>
            <div>
              <span>Last checked</span>
              <strong>
                {monitor.status === 'unknown'
                  ? 'Waiting for first check'
                  : formatRelativeTime(monitor.last_checked_at)}
              </strong>
            </div>
            <div>
              <span>Next check</span>
              <strong title={nextCheck.tooltip}>{nextCheck.label}</strong>
            </div>
          </div>
        </div>

        <div className="detail-block">
          <span className="eyebrow">CONFIGURATION</span>
          <div className="config-list">
            <div>
              <span>Check every</span>
              <strong>
                {intervalOptions.find(
                  ([n]) => n === monitor.interval_seconds,
                )?.[1] || `${monitor.interval_seconds}s`}
              </strong>
            </div>
            <div>
              <span>Timeout</span>
              <strong>{monitor.timeout_seconds} sec</strong>
            </div>
            <div>
              <span>Expected HTTP</span>
              <strong>
                {monitor.expected_status_min}–{monitor.expected_status_max}
              </strong>
            </div>
            <div>
              <span>Degraded after</span>
              <strong>{monitor.degraded_threshold_ms} ms</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 01 Performance Summary */}
      <div className="detail-section">
        <div className="detail-section-head">
          <div className="detail-section-title">
            <span className="eyebrow">01 / PERFORMANCE</span>
            <h3>Performance Summary</h3>
          </div>
          <div className="range-toggle">
            <button
              type="button"
              className={`range-btn ${range === '24h' ? 'active' : ''}`}
              onClick={() => {
                setRange('24h')
                loadMetrics('24h')
              }}
            >
              24H
            </button>
            <button
              type="button"
              className={`range-btn ${range === '7d' ? 'active' : ''}`}
              onClick={() => {
                setRange('7d')
                loadMetrics('7d')
              }}
            >
              7D
            </button>
          </div>
        </div>

        {metricsError ? (
          <ErrorBanner message={metricsError} retry={() => loadMetrics(range)} />
        ) : metricsLoading ? (
          <div className="skeleton metrics-skeleton" />
        ) : (
          <div className="metrics" style={{ margin: '0 0 10px' }}>
            <div className="metric">
              <span>UPTIME</span>
              <strong>{formatUptime(metrics?.uptime_percent)}</strong>
            </div>
            <div className="metric">
              <span>AVG RESPONSE</span>
              <strong>{formatResponseTime(metrics?.avg_response_ms)}</strong>
            </div>
            <div className="metric">
              <span>P95 RESPONSE</span>
              <strong>{formatResponseTime(metrics?.p95_response_ms)}</strong>
            </div>
            <div className="metric">
              <span>CHECKS</span>
              <strong>{metrics?.total_checks ?? '—'}</strong>
            </div>
          </div>
        )}
      </div>

      {/* 02 Response Time */}
      <div className="detail-section">
        <div className="detail-section-head">
          <div className="detail-section-title">
            <span className="eyebrow">02 / LATENCY</span>
            <h3>Response Time</h3>
          </div>
        </div>

        {metricsError ? (
          <ErrorBanner message={metricsError} retry={() => loadMetrics(range)} />
        ) : metricsLoading ? (
          <div className="skeleton" style={{ height: 210 }} />
        ) : (
          <ResponseTimeChart
            points={metrics?.points || []}
          />
        )}
      </div>

      {/* 03 Recent Checks */}
      <div className="detail-section">
        <div className="detail-section-head">
          <div className="detail-section-title">
            <span className="eyebrow">03 / LOGS</span>
            <h3>Recent Checks</h3>
          </div>
          <button
            type="button"
            className="secondary-button"
            style={{ padding: '5px 9px', fontSize: 11 }}
            onClick={() => loadChecks()}
          >
            <RefreshCw size={12} />
            Refresh
          </button>
        </div>

        {checksError ? (
          <ErrorBanner message={checksError} retry={() => loadChecks()} />
        ) : checksLoading ? (
          <SkeletonList />
        ) : checks.length ? (
          <div className="checks-table-wrap">
            <div className="checks-table-head">
              <span>TIME</span>
              <span>HTTP</span>
              <span>RESPONSE</span>
              <span>RESULT</span>
            </div>
            {checks.map((chk) => (
              <div key={chk.id} className="check-item-row">
                <span title={formatAbsoluteTime(chk.checked_at)} className="mono">
                  {formatTimeWithSeconds(chk.checked_at)}
                </span>
                <span className="mono">{chk.http_status ?? '—'}</span>
                <span className="mono">{formatResponseTime(chk.response_ms)}</span>
                <div className="check-result-cell">
                  <span
                    className={`check-dot ${chk.success ? 'success' : 'failed'}`}
                  />
                  <span>{chk.success ? 'Success' : 'Failed'}</span>
                  {!chk.success && chk.error_type && (
                    <span className="check-error-text">
                      ({chk.error_type})
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Empty
            title="No checks recorded yet."
            copy="Checks will appear here once the monitoring worker tests your service."
          />
        )}
      </div>

      {/* 04 Incident History */}
      <div className="detail-section">
        <div className="detail-section-head">
          <div className="detail-section-title">
            <span className="eyebrow">04 / INCIDENTS</span>
            <h3>Incident History</h3>
          </div>
        </div>

        {incidentsError ? (
          <ErrorBanner message={incidentsError} retry={() => loadIncidents()} />
        ) : incidentsLoading ? (
          <SkeletonList />
        ) : incidents.length ? (
          <div className="checks-table-wrap">
            <div className="incident-history-head">
              <span>STATUS</span>
              <span>STARTED</span>
              <span>DURATION</span>
              <span>CAUSE</span>
            </div>
            {incidents.map((inc) => (
              <div key={inc.id} className="incident-history-row">
                <div>
                  <span className={`incident-status ${inc.status}`}>
                    {inc.status === 'open' ? 'ACTIVE INCIDENT' : 'RESOLVED'}
                  </span>
                </div>
                <span title={formatAbsoluteTime(inc.started_at)} className="mono">
                  {formatRelativeTime(inc.started_at)}
                </span>
                <span className="mono">
                  {inc.status === 'open'
                    ? 'Ongoing'
                    : formatDuration(inc.duration_seconds)}
                </span>
                <span style={{ color: 'var(--muted)', fontSize: 12 }}>
                  {inc.cause}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <Empty
            title="No incidents"
            copy="No service disruptions recorded for this monitor."
          />
        )}
      </div>

      {editing && (
        <MonitorForm
          monitor={monitor}
          onClose={() => setEditing(false)}
          onSave={async (payload) => {
            await patch(payload)
            setEditing(false)
          }}
        />
      )}
    </section>
  )
}

function Incidents() {
  const [items, setItems] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<Incident | null>(null)
  const [, setTicker] = useState(0)

  const load = useCallback(async (isPolling = false) => {
    if (!isPolling) setLoading(true)
    try {
      const data = await getIncidents(50)
      setItems(data.items || [])
      setError('')
    } catch {
      if (!isPolling) {
        setError('Unable to reach Raytech Monitor API.')
      }
    } finally {
      if (!isPolling) setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    // Periodic refresh and active incident duration ticker (every 30s)
    const timer = window.setInterval(() => {
      setTicker((n) => n + 1)
      if (!document.hidden) {
        load(true)
      }
    }, 30000)

    const onFocus = () => load(true)
    window.addEventListener('focus', onFocus)

    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [load])

  const sorted = [...items].sort(
    (a, b) => Number(b.status === 'open') - Number(a.status === 'open'),
  )

  return (
    <section className="page-section">
      <div className="page-intro">
        <div>
          <span className="eyebrow">EVENT HISTORY</span>
          <h2>Incidents</h2>
          <p>Service disruptions detected by your monitors.</p>
        </div>
      </div>

      {error && <ErrorBanner message={error} retry={() => load()} />}

      {loading ? (
        <SkeletonList />
      ) : sorted.length ? (
        <div className="incident-list">
          {sorted.map((incident) => {
            const isOngoing = incident.status === 'open'
            const ongoingSeconds = isOngoing
              ? Math.max(
                  0,
                  (Date.now() - new Date(incident.started_at).getTime()) / 1000,
                )
              : incident.duration_seconds

            return (
              <button
                type="button"
                className="incident-row"
                key={incident.id}
                onClick={() =>
                  setSelected(selected?.id === incident.id ? null : incident)
                }
              >
                <div>
                  <span className={`incident-status ${incident.status}`}>
                    {isOngoing ? 'ACTIVE INCIDENT' : 'RESOLVED'}
                  </span>
                  <strong>{incident.monitor_name}</strong>
                  <span>{incident.cause}</span>
                </div>
                <div>
                  <small>Started</small>
                  <b>
                    {new Date(incident.started_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false,
                    })}
                  </b>
                </div>
                <div>
                  <small>Duration</small>
                  <b>{formatDuration(ongoingSeconds)}</b>
                </div>
                <ChevronRight size={16} />
              </button>
            )
          })}

          {selected && (
            <div className="incident-detail">
              <span className="eyebrow">INCIDENT DETAILS</span>
              <div className="incident-detail-grid">
                <span>
                  Monitor
                  <strong>{selected.monitor_name}</strong>
                </span>
                <span>
                  Status
                  <strong>
                    {selected.status === 'open' ? 'Active incident' : 'Resolved'}
                  </strong>
                </span>
                <span>
                  Cause
                  <strong>{selected.cause}</strong>
                </span>
                <span>
                  Started
                  <strong>{formatAbsoluteTime(selected.started_at)}</strong>
                </span>
                <span>
                  Resolved
                  <strong>
                    {selected.resolved_at
                      ? formatAbsoluteTime(selected.resolved_at)
                      : 'Ongoing'}
                  </strong>
                </span>
                <span>
                  Duration
                  <strong>
                    {selected.status === 'open'
                      ? formatDuration(
                          Math.max(
                            0,
                            (Date.now() -
                              new Date(selected.started_at).getTime()) /
                              1000,
                          ),
                        )
                      : formatDuration(selected.duration_seconds)}
                  </strong>
                </span>
                <span>
                  Initial HTTP
                  <strong>{selected.start_http_status ?? '—'}</strong>
                </span>
                <span>
                  Last HTTP
                  <strong>{selected.last_http_status ?? '—'}</strong>
                </span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <Empty
          title="No incidents"
          copy="Service disruptions will appear here when Raytech Monitor detects them."
        />
      )}
    </section>
  )
}

export function LoginScreen() {
  const login = () => {
    window.location.href = `${getApiBaseUrl()}/auth/google/login`
  }

  return (
    <main className="login-shell">
      <div className="login-grid" />
      <div className="login-content">
        <div className="brand login-brand">
          <div className="brand-mark">
            <Activity size={18} />
          </div>
          <div>
            <strong>RAYTECH</strong>
            <span>MONITOR</span>
          </div>
        </div>

        <span className="eyebrow">SIMPLE MONITORING FOR WEBSITES AND APIS</span>
        <h1>
          Know when
          <br />
          <em>something breaks.</em>
        </h1>
        <p>
          Monitor uptime, response status, incidents, and service health from one
          focused workspace.
        </p>

        <button type="button" className="google-button" onClick={login}>
          <span className="google-g">G</span>
          Continue with Google
          <ChevronRight size={17} />
        </button>

        <small>Secure sign-in powered by Google</small>
      </div>

      <div className="login-footer">
        <span>RAYTECH MONITOR / 2026</span>
        <span>Operational visibility, without the noise.</span>
      </div>
    </main>
  )
}
