'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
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
  ShieldCheck,
  Trash2,
  X,
  Zap,
} from 'lucide-react'
import {
  apiBaseUrl,
  getApiBaseUrl,
  createMonitor,
  deleteMonitor,
  getIncidents,
  getMonitor,
  getMonitors,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  updateMonitor,
  type CreateMonitorPayload,
  type Incident,
  type Monitor,
  type MonitorStatus,
  type NotificationItem,
  type UpdateMonitorPayload,
  type User,
} from '@/lib/api'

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

function relative(value?: string | null): string {
  if (!value) return '—'
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000))
  if (seconds < 60) return `${seconds} sec ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`
  return new Date(value).toLocaleDateString()
}

function responseTime(value: number | null): string {
  if (value == null) return '—'
  return value < 1000 ? `${value} ms` : `${(value / 1000).toFixed(2)} s`
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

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

function ErrorBanner({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="error-banner">
      <CircleAlert size={16} />
      <span>{message}</span>
      {retry && <button onClick={retry}>Retry</button>}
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
        }
        knownNoticeIdsRef.current = new Set(data.items.map((n) => n.id))
      }

      setNotices(data.items)
      setUnread(data.unread_count)
    } catch {
      // Keep silent for background polling failures
    }
  }, [])

  useEffect(() => {
    refreshNotifications()
    const interval = window.setInterval(() => {
      refreshNotifications()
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
          <span className="version">RAYTECH / MONITOR</span>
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
            </div>
            <button type="button" onClick={() => setNoticeToast(null)}>
              <X size={15} />
            </button>
          </div>
        )}

        {toastMessage && (
          <div className="alert-toast" style={{ borderColor: 'var(--green)' }}>
            <div className="toast-icon" style={{ color: 'var(--green)', borderColor: 'var(--green)' }}>
              <Check size={15} />
            </div>
            <div>
              <span className="eyebrow" style={{ color: 'var(--green)' }}>SUCCESS</span>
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
              <em>{relative(n.created_at)}</em>
            </span>
          </button>
        ))
      ) : (
        <p className="panel-empty">No notifications</p>
      )}
    </div>
  )
}

function useMonitors() {
  const [data, setData] = useState<Monitor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await getMonitors()
      setData(response.items || [])
      setError('')
    } catch {
      setError('Unable to reach Raytech Monitor API.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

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
  return (
    <button type="button" className="monitor-row" onClick={onClick}>
      <div className="monitor-name">
        <StatusBadge status={monitor.status} />
        <strong>{monitor.name}</strong>
        <span>{hostname(monitor.url)}</span>
      </div>
      <span className="mono">{monitor.last_http_status ?? '—'}</span>
      <span className="mono">{responseTime(monitor.last_response_ms)}</span>
      <span className="muted">
        {monitor.status === 'unknown'
          ? 'Waiting for first check'
          : relative(monitor.last_checked_at)}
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
  const { data, loading, error, load } = useMonitors()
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

      {error && <ErrorBanner message={error} retry={load} />}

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
  const { data, loading, error, load } = useMonitors()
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

      {error && <ErrorBanner message={error} retry={load} />}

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

  const load = useCallback(async () => {
    try {
      const data = await getMonitor(id)
      setMonitor(data)
      setError('')
    } catch {
      setError('Unable to reach Raytech Monitor API.')
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  if (error) {
    return (
      <section className="page-section">
        <ErrorBanner message={error} retry={load} />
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

  return (
    <section className="page-section">
      <button
        type="button"
        className="back-link"
        onClick={() => router.push('/monitors')}
      >
        ← Back to monitors
      </button>

      <div className="detail-head">
        <div>
          <span className="eyebrow">MONITOR / {String(monitor.id).slice(0, 8)}</span>
          <h2>{monitor.name}</h2>
          <a href={monitor.url} target="_blank" rel="noreferrer">
            {monitor.url}
            <ExternalLink size={13} />
          </a>
        </div>
        <StatusBadge status={monitor.status} />
      </div>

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
              <strong>{responseTime(monitor.last_response_ms)}</strong>
            </div>
            <div>
              <span>Last checked</span>
              <strong>
                {monitor.status === 'unknown'
                  ? 'Waiting for first check'
                  : relative(monitor.last_checked_at)}
              </strong>
            </div>
            <div>
              <span>Next check</span>
              <strong>
                {monitor.next_check_at
                  ? new Date(monitor.next_check_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '—'}
              </strong>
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

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getIncidents(50)
      setItems(data.items || [])
      setError('')
    } catch {
      setError('Unable to reach Raytech Monitor API.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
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

      {error && <ErrorBanner message={error} retry={load} />}

      {loading ? (
        <SkeletonList />
      ) : sorted.length ? (
        <div className="incident-list">
          {sorted.map((incident) => (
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
                  {incident.status === 'open' ? 'ACTIVE INCIDENT' : 'RESOLVED'}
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
                  })}
                </b>
              </div>
              <div>
                <small>Duration</small>
                <b>
                  {incident.duration_seconds
                    ? `${Math.floor(incident.duration_seconds / 60)}m ${
                        incident.duration_seconds % 60
                      }s`
                    : 'Ongoing'}
                </b>
              </div>
              <ChevronRight size={16} />
            </button>
          ))}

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
                  Initial HTTP
                  <strong>{selected.start_http_status ?? '—'}</strong>
                </span>
                <span>
                  Last HTTP
                  <strong>{selected.last_http_status ?? '—'}</strong>
                </span>
                <span>
                  Resolved
                  <strong>
                    {selected.resolved_at
                      ? relative(selected.resolved_at)
                      : 'Ongoing'}
                  </strong>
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
