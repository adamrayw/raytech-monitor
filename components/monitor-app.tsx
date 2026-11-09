'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Activity,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  Copy,
  CreditCard,
  ExternalLink,
  Globe,
  LogOut,
  Lock,
  Menu,
  MessageSquareText,
  Pause,
  Pencil,
  Plus,
  RefreshCw,
  Server,
  ServerCog,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Trash2,
  X,
  Zap,
} from 'lucide-react'
import {
  createMonitor,
  deleteMonitor,
  getApiBaseUrl,
  getHeartbeatEvents,
  getIncidents,
  getMonitor,
  getMonitorChecks,
  getMonitorMetrics,
  getMonitors,
  getMonitorSSL,
  getNotifications,
  getSubscription,
  getSubscriptionUsage,
  markAllNotificationsRead,
  markNotificationRead,
  recordProductEvent,
  regenerateHeartbeatToken,
  updateMonitor,
  type CreateMonitorPayload,
  type HeartbeatEvent,
  type Incident,
  type MetricRange,
  type Monitor,
  type MonitorCheck,
  type MonitorMetrics,
  type MonitorMetricPoint,
  type MonitorStatus,
  type MonitorType,
  type NotificationItem,
  type SSLDetails,
  type SSLStatus,
  type SubscriptionResponse,
  type SubscriptionUsageResponse,
  type UpdateMonitorPayload,
  type User,
} from '@/lib/api'
import {
  formatAbsoluteTime,
  formatDuration,
  formatHeartbeatInterval,
  formatHostname,
  formatNextCheck,
  formatRelativeTime,
  formatResponseTime,
  formatSSLDaysRemaining,
  formatSSLExpiry,
  formatTimeUntil,
  formatTimeWithSeconds,
  formatUptime,
} from '@/lib/format'
import SettingsView from '@/components/settings-view'
import StatusPagesView from '@/components/status-pages-view'
import { BillingView, ProBadge } from '@/components/subscription'
import { OnboardingBanner } from '@/components/onboarding-banner'
import AdminView from '@/components/admin-view'
import { FeedbackModal } from '@/components/feedback-modal'

const statusMeta: Record<MonitorStatus, { label: string; className: string }> = {
  operational: { label: 'Operational', className: 'status-operational' },
  degraded: { label: 'Degraded', className: 'status-degraded' },
  down: { label: 'Down', className: 'status-down' },
  paused: { label: 'Paused', className: 'status-paused' },
  unknown: { label: 'Waiting', className: 'status-unknown' },
  healthy: { label: 'Healthy', className: 'status-operational' },
  missed: { label: 'Missed', className: 'status-down' },
  pending: { label: 'Pending', className: 'status-unknown' },
}

const sslStatusMeta: Record<SSLStatus, { label: string; className: string }> = {
  valid: { label: 'Valid', className: 'status-operational' },
  expiring_soon: { label: 'Expiring Soon', className: 'status-degraded' },
  expired: { label: 'Expired', className: 'status-down' },
  invalid: { label: 'Invalid', className: 'status-down' },
  check_failed: { label: 'Check Failed', className: 'status-degraded' },
  paused: { label: 'Paused', className: 'status-paused' },
  unknown: { label: 'Checking certificate...', className: 'status-unknown' },
}

function SSLStatusBadge({ status }: { status?: SSLStatus }) {
  const meta = sslStatusMeta[status || 'unknown'] || sslStatusMeta.unknown
  return (
    <span className={`status-badge ${meta.className}`}>
      <span className={`status-dot ${status === 'unknown' ? 'pulse' : ''}`} />
      {meta.label}
    </span>
  )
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
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notices, setNotices] = useState<NotificationItem[]>([])
  const [unread, setUnread] = useState(0)
  const [noticeToast, setNoticeToast] = useState<NotificationItem | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [feedbackOpen, setFeedbackOpen] = useState(false)

  const profileMenuRef = useRef<HTMLDivElement>(null)
  const knownNoticeIdsRef = useRef<Set<string | number>>(new Set())
  const isInitialNoticeFetchRef = useRef(true)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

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
    pathname === '/admin'
      ? 'admin'
      : pathname === '/settings/billing'
        ? 'billing'
      : pathname === '/monitors'
        ? 'monitors'
        : pathname === '/incidents'
          ? 'incidents'
          : pathname === '/settings'
            ? 'settings'
            : pathname === '/status-pages'
              ? 'status-pages'
              : pathname.startsWith('/monitors/')
                ? 'detail'
                : 'overview'

  const openFeedback = useCallback(() => {
    setProfileOpen(false)
    setFeedbackOpen(true)
    void recordProductEvent('feedback_opened', { page_path: pathname }).catch(() => undefined)
  }, [pathname])

  const closeFeedback = useCallback(() => setFeedbackOpen(false), [])

  useEffect(() => {
    const event = page === 'overview'
      ? 'dashboard_viewed'
      : page === 'incidents'
        ? 'incident_viewed'
        : page === 'billing'
          ? 'billing_viewed'
          : page === 'status-pages'
            ? 'status_page_viewed'
            : null
    if (!event) return

    void recordProductEvent(event, { page_path: pathname }).catch(() => undefined)
  }, [page, pathname])

  const title =
    page === 'overview'
      ? 'Overview'
      : page === 'monitors'
        ? 'Monitors'
        : page === 'incidents'
          ? 'Incidents'
          : page === 'status-pages'
            ? 'Status Pages'
            : page === 'settings'
              ? 'Settings'
              : page === 'billing'
                ? 'Billing & Plan'
                : page === 'admin'
                  ? 'Administration'
                  : 'Monitor detail'

  return (
    <div className="app-shell">
      {/* Mobile Drawer Backdrop Overlay */}
      {mobileNav && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-35 md:hidden"
          onClick={() => setMobileNav(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}>
        <div className="brand">
          <Link
            href="/app"
            onClick={() => setMobileNav(false)}
            className="flex items-center gap-2 font-mono text-xs tracking-widest text-[#69737c] no-underline select-none"
          >
            <span>RAYTECH</span>
            <span className="text-[#3f4a52]">/</span>
            <strong className="font-semibold text-[#eafcff]">MONITOR</strong>
          </Link>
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
          <button
            type="button"
            className={page === 'status-pages' ? 'active' : ''}
            onClick={() => {
              router.push('/status-pages')
              setMobileNav(false)
            }}
          >
            <Globe size={16} />
            Status Pages
          </button>
          <button
            type="button"
            className={page === 'settings' ? 'active' : ''}
            onClick={() => {
              router.push('/settings')
              setMobileNav(false)
            }}
          >
            <Sliders size={16} />
            Settings
          </button>
          <button
            type="button"
            className={page === 'billing' ? 'active' : ''}
            onClick={() => {
              router.push('/settings/billing')
              setMobileNav(false)
            }}
          >
            <CreditCard size={16} />
            Billing &amp; Plan
          </button>
          {user.is_admin && (
            <button
              type="button"
              className={page === 'admin' ? 'active' : ''}
              onClick={() => {
                router.push('/admin')
                setMobileNav(false)
              }}
            >
              <ServerCog size={16} />
              Administration
            </button>
          )}
        </nav>

        <div className="sidebar-foot">
          <button type="button" className="sidebar-feedback" onClick={openFeedback}>
            <MessageSquareText size={14} aria-hidden="true" />
            Kirim Masukan
          </button>
          <span className="live-line">
            <span className="live-dot" />
            API connected
          </span>
          <span className="version">RAYTECH / MONITOR v0.1</span>
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-2 text-xs font-mono text-[var(--muted)] hover:text-[#f87171] hover:bg-white/[0.04] p-1.5 rounded transition-colors border-0 bg-transparent cursor-pointer text-left mt-1"
          >
            <LogOut size={13} />
            <span>Sign out</span>
          </button>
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
                  onOpenSettings={() => {
                    setNotificationsOpen(false)
                    router.push('/settings')
                  }}
                />
              )}
            </div>

            {/* Interactive User Profile Dropdown */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                className="user-menu flex items-center gap-2 p-1 rounded-md hover:bg-white/[0.06] transition-colors border-0 bg-transparent cursor-pointer text-left"
                aria-expanded={profileOpen}
                aria-haspopup="true"
                aria-label="User profile menu"
              >
                <div className="avatar">
                  {user.picture ? (
                    <img src={user.picture} alt="" />
                  ) : (
                    initials(user)
                  )}
                </div>
                <div className="user-info hidden sm:flex flex-col">
                  <span className="text-xs text-[var(--text)] font-medium leading-none">{user.name || 'Account'}</span>
                  <small className="text-[10px] text-[var(--muted)] font-mono leading-tight mt-0.5 truncate max-w-[120px]">{user.email}</small>
                </div>
                <ChevronDown size={14} className={`text-[var(--muted)] transition-transform duration-150 ${profileOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileOpen && (
                <div className="profile-dropdown absolute right-0 top-full mt-2 w-60 rounded-[var(--radius)] border border-[var(--line-bright)] bg-[#0d1114] p-2 shadow-2xl shadow-black/90 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="px-2.5 py-2 border-b border-[var(--line)]">
                    <p className="text-xs font-medium text-[var(--text)] truncate">{user.name || 'Account'}</p>
                    <p className="text-[11px] font-mono text-[var(--muted)] truncate mt-0.5">{user.email}</p>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false)
                        router.push('/settings')
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-[var(--muted)] hover:text-[var(--text)] hover:bg-white/[0.05] rounded transition-colors border-0 bg-transparent cursor-pointer text-left font-mono"
                    >
                      <Sliders size={14} className="text-[var(--cyan)]" />
                      <span>Account Settings</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false)
                        router.push('/settings/billing')
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-[var(--muted)] hover:text-[var(--text)] hover:bg-white/[0.05] rounded transition-colors border-0 bg-transparent cursor-pointer text-left font-mono"
                    >
                      <CreditCard size={14} className="text-[var(--cyan)]" />
                      <span>Billing &amp; Plan</span>
                    </button>

                    <button
                      type="button"
                      onClick={openFeedback}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-[var(--muted)] hover:text-[var(--text)] hover:bg-white/[0.05] rounded transition-colors border-0 bg-transparent cursor-pointer text-left font-mono"
                    >
                      <MessageSquareText size={14} className="text-[var(--cyan)]" />
                      <span>Kirim Masukan</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-[var(--line)]">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false)
                        onLogout()
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-mono text-[#f87171] hover:bg-[#f87171]/10 rounded transition-colors border-0 bg-transparent cursor-pointer text-left"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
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
                {noticeToast.event_type === 'incident_resolved' ||
                noticeToast.event_type === 'heartbeat_recovered'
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
            <Overview user={user} router={router} onShowToast={showToast} />
          )}
          {page === 'monitors' && (
            <Monitors router={router} onShowToast={showToast} />
          )}
          {page === 'incidents' && <Incidents />}
          {page === 'status-pages' && (
            <StatusPagesView user={user} onShowToast={showToast} />
          )}
          {page === 'settings' && (
            <SettingsView user={user} onShowToast={showToast} />
          )}
          {page === 'billing' && (
            <BillingView user={user} onShowToast={showToast} />
          )}
          {page === 'admin' && <AdminView user={user} />}
          {page === 'detail' && (
            <Detail
              id={pathname.split('/')[2]}
              router={router}
              onShowToast={showToast}
            />
          )}
        </div>
      </main>
      <FeedbackModal
        isOpen={feedbackOpen}
        pagePath={pathname}
        onClose={closeFeedback}
        onSubmitted={() => showToast('Masukan berhasil dikirim')}
      />
    </div>
  )
}

function NotificationPanel({
  notices,
  onRead,
  onReadAll,
  onOpenSettings,
}: {
  notices: NotificationItem[]
  onRead: (n: NotificationItem) => void
  onReadAll: () => void
  onOpenSettings?: () => void
}) {
  const unreadCount = notices.filter((n) => !n.is_read).length

  return (
    <div className="notification-panel">
      <div className="panel-head">
        <strong>
          Notifications {unreadCount > 0 && <span style={{ color: 'var(--cyan)', fontSize: 11 }}>({unreadCount})</span>}
        </strong>
        {unreadCount > 0 && (
          <button type="button" onClick={onReadAll}>
            Mark all as read
          </button>
        )}
      </div>

      <div className="notification-panel-body">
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

      {onOpenSettings && (
        <div className="notification-panel-foot">
          <button type="button" onClick={onOpenSettings}>
            <Sliders size={12} />
            Email notification settings &rarr;
          </button>
        </div>
      )}
    </div>
  )
}

function useMonitors() {
  const [data, setData] = useState<Monitor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reqSeqRef = useRef(0)
  const isMountedRef = useRef(true)
  const timerRef = useRef<number | null>(null)
  const unknownStartedAtRef = useRef<number | null>(null)
  const dataRef = useRef<Monitor[]>(data)
  dataRef.current = data

  const load = useCallback(async (isPolling = false) => {
    if (!isMountedRef.current) return
    if (!isPolling) setLoading(true)
    const seq = ++reqSeqRef.current

    try {
      const response = await getMonitors()
      if (!isMountedRef.current || seq !== reqSeqRef.current) return
      setData(response.items || [])
      setError('')
    } catch {
      if (!isMountedRef.current || seq !== reqSeqRef.current) return
      // Network frontend failure should not mark monitor Down or wipe data
      if (!isPolling) {
        setError('Unable to reach Raytech Monitor API.')
      }
    } finally {
      if (isMountedRef.current && seq === reqSeqRef.current && !isPolling) {
        setLoading(false)
      }
    }
  }, [])

  const hasUnknown = data.some(
    (m) =>
      m.status === 'unknown' ||
      m.status === 'pending' ||
      (m.ssl_monitoring_enabled && m.ssl_status === 'unknown'),
  )

  // Maintain unknown start time
  useEffect(() => {
    if (hasUnknown) {
      if (unknownStartedAtRef.current === null) {
        unknownStartedAtRef.current = Date.now()
      }
    } else {
      unknownStartedAtRef.current = null
    }
  }, [hasUnknown])

  // Adaptive scheduling loop
  useEffect(() => {
    isMountedRef.current = true

    const scheduleNext = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }

      if (!isMountedRef.current) return
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return
      }

      const currentHasUnknown = dataRef.current.some(
        (m) =>
          m.status === 'unknown' ||
          m.status === 'pending' ||
          (m.ssl_monitoring_enabled && m.ssl_status === 'unknown'),
      )
      let interval = 30000 // Normal list polling: 30s

      if (currentHasUnknown) {
        const elapsed = unknownStartedAtRef.current
          ? Date.now() - unknownStartedAtRef.current
          : 0

        // Unknown fast polling: 3.5s up to 40 seconds
        if (elapsed < 40000) {
          interval = 3500
        } else {
          // Timeout reached, drop back to normal 30s
          interval = 30000
        }
      }

      timerRef.current = window.setTimeout(async () => {
        if (!isMountedRef.current) return
        await load(true)
        scheduleNext()
      }, interval)
    }

    scheduleNext()

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        load(true)
        scheduleNext()
      } else {
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current)
          timerRef.current = null
        }
      }
    }

    const onFocus = () => {
      load(true)
      scheduleNext()
    }

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', onFocus)

    return () => {
      isMountedRef.current = false
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', onFocus)
    }
  }, [load, hasUnknown])

  // Initial load on mount
  useEffect(() => {
    load(false)
  }, [load])

  const addOptimisticMonitor = useCallback((newMonitor: Monitor) => {
    unknownStartedAtRef.current = Date.now()
    setData((prev) => [newMonitor, ...prev.filter((m) => m.id !== newMonitor.id)])
  }, [])

  const updateOptimisticMonitor = useCallback(
    (id: string | number, patch: Partial<Monitor>) => {
      setData((prev) =>
        prev.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      )
    },
    [],
  )

  return {
    data,
    loading,
    error,
    load,
    setData,
    addOptimisticMonitor,
    updateOptimisticMonitor,
  }
}

function Summary({ monitors }: { monitors: Monitor[] }) {
  const counts = useMemo(
    () => ({
      total: monitors.length,
      operational: monitors.filter((m) => m.status === 'operational' || m.status === 'healthy').length,
      degraded: monitors.filter((m) => m.status === 'degraded').length,
      down: monitors.filter((m) => m.status === 'down' || m.status === 'missed').length,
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
  const isUnknown = monitor.status === 'unknown'

  let sslBadge = null
  if (monitor.ssl_monitoring_enabled) {
    const sslStatus = monitor.ssl_status || 'unknown'
    if (sslStatus === 'valid') {
      sslBadge = (
        <span
          className="ssl-badge ssl-valid"
          title={`SSL Valid · Expires ${formatSSLExpiry(monitor.ssl_expires_at)}`}
        >
          SSL Valid · {formatSSLDaysRemaining(monitor.ssl_expires_at, monitor.ssl_days_remaining)}
        </span>
      )
    } else if (sslStatus === 'expiring_soon') {
      sslBadge = (
        <span
          className="ssl-badge ssl-expiring"
          title={`SSL certificate expiring soon: ${formatSSLDaysRemaining(monitor.ssl_expires_at, monitor.ssl_days_remaining)}`}
        >
          SSL Expiring · {formatSSLDaysRemaining(monitor.ssl_expires_at, monitor.ssl_days_remaining)}
        </span>
      )
    } else if (sslStatus === 'expired') {
      sslBadge = (
        <span className="ssl-badge ssl-expired" title="SSL certificate has expired">
          SSL Expired
        </span>
      )
    } else if (sslStatus === 'invalid') {
      sslBadge = (
        <span className="ssl-badge ssl-invalid" title={monitor.ssl_error_message || 'SSL certificate is invalid'}>
          SSL Invalid
        </span>
      )
    } else if (sslStatus === 'check_failed') {
      sslBadge = (
        <span className="ssl-badge ssl-expiring" title={monitor.ssl_error_message || 'SSL check failed'}>
          SSL Check Failed
        </span>
      )
    } else if (sslStatus === 'unknown') {
      sslBadge = (
        <span className="ssl-badge ssl-unknown" title="Checking SSL certificate...">
          SSL Checking...
        </span>
      )
    }
  }

  const isHeartbeat = monitor.type === 'heartbeat'

  return (
    <button type="button" className="monitor-row" onClick={onClick}>
      <div className="monitor-name">
        <StatusBadge status={monitor.status} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <strong>{monitor.name}</strong>
          <span className={`type-badge ${isHeartbeat ? 'heartbeat' : 'http'}`}>
            {isHeartbeat ? 'HEARTBEAT' : 'HTTP'}
          </span>
          {monitor.is_restricted_by_plan && (
            <span
              className="text-[9px] font-mono px-1.5 py-0.5 rounded border border-amber-500/40 text-amber-300 bg-amber-500/10 uppercase tracking-wider"
              title="Restricted by Free tier limits. Upgrade to Pro to resume checks."
            >
              RESTRICTED
            </span>
          )}
          {sslBadge}
        </div>
        <span>
          {isHeartbeat
            ? `Every ${formatHeartbeatInterval(monitor.expected_interval_seconds)} · Grace ${formatHeartbeatInterval(monitor.grace_period_seconds)}`
            : formatHostname(monitor.url || '')}
        </span>
      </div>
      <span className="mono status-text-transition">
        {isHeartbeat ? '—' : (monitor.last_http_status ?? '—')}
      </span>
      <span className="mono status-text-transition">
        {isHeartbeat ? '—' : formatResponseTime(monitor.last_response_ms)}
      </span>
      <span
        className={`muted status-text-transition ${
          isUnknown || monitor.status === 'pending' ? 'status-text-waiting' : ''
        }`}
        title={isHeartbeat ? (monitor.deadline_at ? `Deadline: ${formatAbsoluteTime(monitor.deadline_at)}` : '') : nextCheck.tooltip}
      >
        {isHeartbeat
          ? monitor.status === 'pending'
            ? 'Waiting for first heartbeat'
            : formatRelativeTime(monitor.last_heartbeat_at)
          : isUnknown
            ? 'Waiting for first check'
            : formatRelativeTime(monitor.last_checked_at)}
      </span>
      <ChevronRight size={16} className="row-chevron" />
    </button>
  )
}

function Overview({
  user,
  router,
  onShowToast,
}: {
  user: User
  router: ReturnType<typeof useRouter>
  onShowToast: (msg: string) => void
}) {
  const { data, loading, error, load, addOptimisticMonitor } = useMonitors()
  const [modal, setModal] = useState(false)

  const state = data.some((m) => m.status === 'down' || m.status === 'missed')
    ? 'Service disruption detected'
    : data.some((m) => m.status === 'degraded')
      ? 'Some services are degraded'
      : data.some((m) => m.status === 'unknown' || m.status === 'pending') && data.every((m) => m.status === 'unknown' || m.status === 'pending')
        ? 'Waiting for initial checks'
        : 'All systems operational'

  const handleCreate = async (
    payload: CreateMonitorPayload | UpdateMonitorPayload,
  ) => {
    const created = await createMonitor(payload as CreateMonitorPayload)
    if (!created.heartbeat_token) {
      setModal(false)
    }
    addOptimisticMonitor({
      ...created,
      status: created.status || (created.type === 'heartbeat' ? 'pending' : 'unknown'),
      last_http_status: created.last_http_status ?? null,
      last_response_ms: created.last_response_ms ?? null,
      last_checked_at: created.last_checked_at ?? null,
      next_check_at: created.next_check_at ?? null,
    })
    onShowToast('Monitor created')
    return created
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
                      : data.some((m) => m.status === 'unknown') && data.every((m) => m.status === 'unknown')
                        ? 'unknown'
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
            <OnboardingBanner user={user} onStartCreate={() => setModal(true)} />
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
  const {
    data,
    loading,
    error,
    load,
    addOptimisticMonitor,
    updateOptimisticMonitor,
  } = useMonitors()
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
      const updated = await updateMonitor(editing.id, payload)
      updateOptimisticMonitor(editing.id, updated)
      onShowToast('Monitor updated')
      setModal(false)
      setEditing(null)
      return updated
    } else {
      const created = await createMonitor(payload as CreateMonitorPayload)
      addOptimisticMonitor({
        ...created,
        status: created.status || (created.type === 'heartbeat' ? 'pending' : 'unknown'),
        last_http_status: created.last_http_status ?? null,
        last_response_ms: created.last_response_ms ?? null,
        last_checked_at: created.last_checked_at ?? null,
        next_check_at: created.next_check_at ?? null,
      })
      onShowToast('Monitor created')
      if (!created.heartbeat_token) {
        setModal(false)
        setEditing(null)
      }
      return created
    }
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

function HeartbeatSecretDisplayModal({
  token,
  title = 'Heartbeat Integration Endpoint',
  subtitle = 'Send an HTTP POST to this endpoint when your script or backup job finishes successfully.',
  onClose,
  onDone,
}: {
  token: string
  title?: string
  subtitle?: string
  onClose: () => void
  onDone?: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [copiedSnippet, setCopiedSnippet] = useState(false)
  const [activeTab, setActiveTab] = useState<'curl' | 'sh'>('curl')

  const endpointUrl = `${getApiBaseUrl()}/heartbeat/${token}`
  const curlCommand = `curl -fsS -X POST "${endpointUrl}"`
  const shellScript = `#!/bin/sh\nif /path/to/backup.sh; then\n  curl -fsS -X POST "${endpointUrl}"\nfi`

  return (
    <div className="modal-backdrop">
      <div className="modal" style={{ maxWidth: 580, width: '100%', boxSizing: 'border-box' }}>
        <div className="modal-head" style={{ marginBottom: 16 }}>
          <div>
            <span className="eyebrow" style={{ color: 'var(--cyan)' }}>BEARER CREDENTIAL</span>
            <h3>{title}</h3>
          </div>
        </div>

        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 16px' }}>
          {subtitle}
        </p>

        {/* 4-Step Onboarding Guide */}
        <div className="hb-onboarding">
          <span className="eyebrow" style={{ color: 'var(--cyan)', display: 'block', marginBottom: 4 }}>
            HOW HEARTBEAT MONITORING WORKS
          </span>
          <div className="hb-onboarding-grid">
            <div className="hb-step-item">
              <span className="hb-step-badge">1</span>
              <div className="hb-step-content">
                <strong>Create Monitor</strong>
                <span>Configured interval & grace period are saved in Pending status.</span>
              </div>
            </div>
            <div className="hb-step-item">
              <span className="hb-step-badge">2</span>
              <div className="hb-step-content">
                <strong>Add to your script</strong>
                <span>Call the heartbeat endpoint ONLY after your job exits successfully.</span>
              </div>
            </div>
            <div className="hb-step-item">
              <span className="hb-step-badge">3</span>
              <div className="hb-step-content">
                <strong>Run & activate</strong>
                <span>First successful heartbeat activates the schedule and turns status Healthy.</span>
              </div>
            </div>
            <div className="hb-step-item">
              <span className="hb-step-badge">4</span>
              <div className="hb-step-content">
                <strong>Automated alerts</strong>
                <span>Raytech opens an incident and alerts you if a scheduled heartbeat is missed.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Heartbeat URL */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%', minWidth: 0 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Heartbeat URL
          </span>
          <div style={{ display: 'flex', gap: 8, width: '100%', minWidth: 0 }}>
            <input
              readOnly
              value={endpointUrl}
              style={{
                fontFamily: 'monospace',
                fontSize: 11,
                background: '#090d16',
                flex: 1,
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            />
            <button
              type="button"
              className="secondary-button"
              style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
              onClick={() => {
                navigator.clipboard.writeText(endpointUrl)
                setCopied(true)
                setTimeout(() => setCopied(false), 2500)
              }}
            >
              {copied ? <Check size={14} style={{ color: 'var(--green)' }} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy URL'}
            </button>
          </div>
        </div>

        {/* Integration Code Snippets (Tabbed) */}
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={`secondary-button ${activeTab === 'curl' ? 'active' : ''}`}
                style={{
                  fontSize: 11,
                  padding: '3px 10px',
                  height: 'auto',
                  borderColor: activeTab === 'curl' ? 'var(--cyan)' : undefined,
                  color: activeTab === 'curl' ? 'var(--cyan)' : undefined,
                }}
                onClick={() => setActiveTab('curl')}
              >
                cURL
              </button>
              <button
                type="button"
                className={`secondary-button ${activeTab === 'sh' ? 'active' : ''}`}
                style={{
                  fontSize: 11,
                  padding: '3px 10px',
                  height: 'auto',
                  borderColor: activeTab === 'sh' ? 'var(--cyan)' : undefined,
                  color: activeTab === 'sh' ? 'var(--cyan)' : undefined,
                }}
                onClick={() => setActiveTab('sh')}
              >
                Shell Script
              </button>
            </div>
            <button
              type="button"
              className="secondary-button"
              style={{ fontSize: 11, padding: '3px 10px', height: 'auto', whiteSpace: 'nowrap' }}
              onClick={() => {
                const code = activeTab === 'curl' ? curlCommand : shellScript
                navigator.clipboard.writeText(code)
                setCopiedSnippet(true)
                setTimeout(() => setCopiedSnippet(false), 2500)
              }}
            >
              {copiedSnippet ? <Check size={13} style={{ color: 'var(--green)' }} /> : <Copy size={13} />}
              {copiedSnippet ? 'Copied' : `Copy ${activeTab === 'curl' ? 'cURL' : 'Script'}`}
            </button>
          </div>
          <pre className="secret-box" style={{ margin: 0 }}>
            {activeTab === 'curl' ? curlCommand : shellScript}
          </pre>
        </div>

        <div className="secret-box-warning">
          <CircleAlert size={14} style={{ flexShrink: 0 }} />
          <span>This secret token is displayed only once. Store it in your scheduled jobs now.</span>
        </div>

        <div className="modal-foot" style={{ marginTop: 20 }}>
          <button
            type="button"
            className="primary-button"
            style={{ width: '100%' }}
            onClick={() => {
              onClose()
              if (onDone) onDone()
            }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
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
  const [monitorType, setMonitorType] = useState<MonitorType>(monitor?.type || 'http')
  const [name, setName] = useState(monitor?.name || '')
  const [description, setDescription] = useState(monitor?.description || '')
  const [url, setUrl] = useState(monitor?.url || '')
  const [interval, setIntervalValue] = useState(monitor?.interval_seconds || 300)
  const [timeout, setTimeoutValue] = useState(monitor?.timeout_seconds || 10)
  const [min, setMin] = useState(monitor?.expected_status_min || 200)
  const [max, setMax] = useState(monitor?.expected_status_max || 299)
  const [threshold, setThreshold] = useState(monitor?.degraded_threshold_ms || 1500)
  const [sslEnabled, setSslEnabled] = useState(monitor?.ssl_monitoring_enabled ?? false)
  const [sslWarningDays, setSslWarningDays] = useState(monitor?.ssl_warning_days ?? 14)

  // Subscription & quota state
  const [subscription, setSubscription] = useState<SubscriptionResponse | null>(null)
  const [usage, setUsage] = useState<SubscriptionUsageResponse | null>(null)

  useEffect(() => {
    getSubscription().then(setSubscription).catch(() => {})
    getSubscriptionUsage().then(setUsage).catch(() => {})
  }, [])

  const isPro = subscription?.plan === 'pro' || subscription?.legacy_override === true
  const minHttpInterval = subscription?.entitlements?.min_http_interval_seconds ?? (isPro ? 60 : 300)
  const sslEntitled = subscription?.entitlements?.ssl_monitoring ?? isPro

  // Adjust interval if current is below plan allowed minimum
  useEffect(() => {
    if (!monitor && !isPro && interval < minHttpInterval) {
      setIntervalValue(minHttpInterval)
    }
  }, [isPro, minHttpInterval, interval, monitor])

  const httpCount = usage?.http_monitors?.used ?? 0
  const httpLimit = usage?.http_monitors?.limit ?? (isPro ? 20 : 3)
  const isHttpQuotaReached = !monitor && monitorType === 'http' && httpCount >= httpLimit
  const isHttpNearLimit = !monitor && monitorType === 'http' && !isHttpQuotaReached && httpCount === httpLimit - 1

  const hbCount = usage?.heartbeat_monitors?.used ?? 0
  const hbLimit = usage?.heartbeat_monitors?.limit ?? (isPro ? 20 : 1)
  const isHbQuotaReached = !monitor && monitorType === 'heartbeat' && hbCount >= hbLimit
  const isHbNearLimit = !monitor && monitorType === 'heartbeat' && !isHbQuotaReached && hbCount === hbLimit - 1

  const isQuotaReached = monitorType === 'http' ? isHttpQuotaReached : isHbQuotaReached

  // Heartbeat-specific state
  const [hbInterval, setHbInterval] = useState(monitor?.expected_interval_seconds || 3600)
  const [hbGrace, setHbGrace] = useState(monitor?.grace_period_seconds || 600)
  const [createdTokenInfo, setCreatedTokenInfo] = useState<{ id: string | number; token: string } | null>(null)

  const [advanced, setAdvanced] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isHttps = /^https:\/\//i.test(url.trim())

  const hbIntervalOptions: [number, string][] = [
    [60, '1 minute'],
    [300, '5 minutes'],
    [900, '15 minutes'],
    [1800, '30 minutes'],
    [3600, '1 hour'],
    [21600, '6 hours'],
    [43200, '12 hours'],
    [86400, '24 hours'],
  ]

  const hbGraceOptions: [number, string][] = [
    [60, '1 minute'],
    [300, '5 minutes'],
    [600, '10 minutes'],
    [900, '15 minutes'],
    [1800, '30 minutes'],
    [3600, '1 hour'],
  ]

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submitting) return

    const trimmedName = name.trim()

    if (!trimmedName) {
      setError('Monitor name is required.')
      return
    }

    if (monitorType === 'heartbeat') {
      setSubmitting(true)
      setError('')
      try {
        const result: any = await onSave({
          type: 'heartbeat',
          name: trimmedName,
          expected_interval_seconds: hbInterval,
          grace_period_seconds: hbGrace,
          description: description.trim() || undefined,
        })
        if (result && result.heartbeat_token) {
          setCreatedTokenInfo({ id: result.id, token: result.heartbeat_token })
        } else {
          onClose()
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to save heartbeat monitor.')
      } finally {
        setSubmitting(false)
      }
      return
    }

    const trimmedUrl = url.trim()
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
        type: 'http',
        name: trimmedName,
        url: trimmedUrl,
        interval_seconds: interval,
        timeout_seconds: timeout,
        expected_status_min: min,
        expected_status_max: max,
        degraded_threshold_ms: threshold,
        ssl_monitoring_enabled: isHttps ? sslEnabled : false,
        ssl_warning_days: sslWarningDays,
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

  // One-time secret display screen after heartbeat monitor creation
  if (createdTokenInfo) {
    return (
      <HeartbeatSecretDisplayModal
        token={createdTokenInfo.token}
        title="Heartbeat Monitor Created"
        subtitle="Send an HTTP POST to this endpoint when your script or backup job finishes successfully."
        onClose={onClose}
        onDone={() => {
          if (typeof window !== 'undefined') {
            window.location.href = `/monitors/${createdTokenInfo.id}`
          }
        }}
      />
    )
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

        {/* Quota reached banner */}
        {isQuotaReached && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius)',
              background: '#1d1215',
              border: '1px solid #552b35',
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              fontSize: 12,
            }}
          >
            <div>
              <strong style={{ color: 'var(--red)', display: 'block', marginBottom: 2 }}>
                {monitorType === 'http'
                  ? `You've reached your ${isPro ? 'Pro' : 'Free'} plan limit of ${httpLimit} HTTP monitors.`
                  : `You've reached your ${isPro ? 'Pro' : 'Free'} plan limit of ${hbLimit} Heartbeat monitors.`}
              </strong>
              <span style={{ color: 'var(--muted)', fontSize: 11 }}>
                Upgrade your subscription to increase monitoring quotas and unlock 1-minute intervals.
              </span>
            </div>
            <a
              href="/settings/billing"
              className="primary-button"
              style={{
                fontSize: 11,
                padding: '6px 12px',
                whiteSpace: 'nowrap',
                textDecoration: 'none',
              }}
            >
              View Plans
            </a>
          </div>
        )}

        {/* Subtle Near Limit indicator */}
        {!isQuotaReached && (isHttpNearLimit || isHbNearLimit) && (
          <div
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius)',
              background: 'var(--panel-2)',
              border: '1px solid var(--line-bright)',
              marginBottom: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 11,
              color: 'var(--muted)',
            }}
          >
            <span>
              Quota notice:{' '}
              {monitorType === 'http'
                ? `${httpCount} of ${httpLimit} HTTP monitors used`
                : `${hbCount} of ${hbLimit} Heartbeat monitors used`}
            </span>
            <a
              href="/settings/billing"
              style={{ color: 'var(--cyan)', textDecoration: 'none' }}
            >
              Upgrade plan
            </a>
          </div>
        )}

        {!monitor && (
          <div className="monitor-type-tabs">
            <button
              type="button"
              className={`monitor-type-tab ${monitorType === 'http' ? 'active' : ''}`}
              onClick={() => setMonitorType('http')}
            >
              HTTP / HTTPS
            </button>
            <button
              type="button"
              className={`monitor-type-tab ${monitorType === 'heartbeat' ? 'active' : ''}`}
              onClick={() => setMonitorType('heartbeat')}
            >
              Heartbeat
            </button>
          </div>
        )}

        <label>
          Monitor name
          <input
            value={name}
            disabled={submitting}
            onChange={(e) => setName(e.target.value)}
            placeholder={monitorType === 'heartbeat' ? 'Production Database Backup' : 'Raytech Monitor API'}
          />
        </label>

        {monitorType === 'heartbeat' ? (
          <>
            <label>
              Expected interval
              <select
                value={hbInterval}
                disabled={submitting}
                onChange={(e) => setHbInterval(Number(e.target.value))}
              >
                {hbIntervalOptions.map(([val, label]) => (
                  <option value={val} key={val}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Grace period
              <select
                value={hbGrace}
                disabled={submitting}
                onChange={(e) => setHbGrace(Number(e.target.value))}
              >
                {hbGraceOptions.map(([val, label]) => (
                  <option value={val} key={val}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Description (optional)
              <input
                value={description}
                disabled={submitting}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Production PostgreSQL backup task"
              />
            </label>
          </>
        ) : (
          <>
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
                {intervalOptions.map(([value, label]) => {
                  const isLocked = !isPro && value < minHttpInterval
                  return (
                    <option value={value} key={value} disabled={isLocked}>
                      {label} {isLocked ? '— Pro only (min 5m on Free)' : ''}
                    </option>
                  )
                })}
              </select>
            </label>

            {/* SSL Certificate Monitoring */}
            <div className="ssl-form-section">
              <div className="ssl-toggle-row">
                <div className="ssl-toggle-label">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <strong>Monitor SSL certificate</strong>
                    <ProBadge size="xs" />
                  </div>
                  <small>Track certificate validity and get notified before expiry.</small>
                  {!sslEntitled && !monitor?.ssl_monitoring_enabled && (
                    <span style={{ color: 'var(--cyan)', fontSize: 11, marginTop: 4, display: 'block' }}>
                      SSL monitoring is a Pro feature.{' '}
                      <a href="/settings/billing" style={{ color: 'var(--cyan)', textDecoration: 'underline' }}>
                        View Plans
                      </a>
                    </span>
                  )}
                  {(sslEntitled || monitor?.ssl_monitoring_enabled) && !isHttps && (
                    <span style={{ color: 'var(--amber)', fontSize: 11, marginTop: 4 }}>
                      SSL monitoring requires an HTTPS URL.
                    </span>
                  )}
                </div>
                <label
                  className="ssl-switch"
                  title={
                    !sslEntitled && !monitor?.ssl_monitoring_enabled
                      ? 'Pro plan required'
                      : !isHttps
                        ? 'Requires HTTPS URL'
                        : undefined
                  }
                >
                  <input
                    type="checkbox"
                    disabled={
                      submitting ||
                      !isHttps ||
                      (!sslEntitled && !monitor?.ssl_monitoring_enabled)
                    }
                    checked={isHttps && sslEnabled && (sslEntitled || Boolean(monitor?.ssl_monitoring_enabled))}
                    onChange={(e) => setSslEnabled(e.target.checked)}
                  />
                  <span className="ssl-slider" />
                </label>
              </div>

              {isHttps && sslEnabled && (sslEntitled || Boolean(monitor?.ssl_monitoring_enabled)) && (
                <label style={{ marginTop: 14 }}>
                  Expiry warning threshold
                  <select
                    value={sslWarningDays}
                    disabled={submitting}
                    onChange={(e) => setSslWarningDays(Number(e.target.value))}
                  >
                    <option value={30}>30 days</option>
                    <option value={14}>14 days</option>
                    <option value={7}>7 days</option>
                    <option value={3}>3 days</option>
                  </select>
                </label>
              )}
            </div>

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
          </>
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
            disabled={submitting || isQuotaReached}
          >
            {submitting
              ? monitor
                ? 'Saving...'
                : 'Creating...'
              : isQuotaReached
                ? 'Limit Reached'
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

const hbEventMeta: Record<string, { label: string; result: string; className: string }> = {
  ping: { label: 'Heartbeat received', result: 'Success', className: 'success' },
  recovery: { label: 'Incident resolved', result: 'Recovered', className: 'success' },
  missed: { label: 'Expected heartbeat missed', result: 'Missed', className: 'failed' },
  paused: { label: 'Monitoring paused', result: 'Paused', className: 'muted' },
  resumed: { label: 'Monitoring resumed', result: 'Resumed', className: 'cyan' },
  token_regenerated: { label: 'Token rotated', result: 'Rotated', className: 'muted' },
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

  // v0.1 Performance Metrics (HTTP monitors only)
  const [range, setRange] = useState<MetricRange>('24h')
  const [metrics, setMetrics] = useState<MonitorMetrics | null>(null)
  const [metricsLoading, setMetricsLoading] = useState(true)
  const [metricsError, setMetricsError] = useState('')

  // v0.1 Recent Checks (HTTP monitors only)
  const [checks, setChecks] = useState<MonitorCheck[]>([])
  const [checksLoading, setChecksLoading] = useState(true)
  const [checksError, setChecksError] = useState('')
  const [checksPage, setChecksPage] = useState(1)

  // Heartbeat monitoring state
  const [hbEvents, setHbEvents] = useState<HeartbeatEvent[]>([])
  const [hbEventsLoading, setHbEventsLoading] = useState(false)
  const [hbEventsError, setHbEventsError] = useState('')
  const [hbEventsPage, setHbEventsPage] = useState(1)
  const [rotatedToken, setRotatedToken] = useState<string | null>(null)
  const [rotatingToken, setRotatingToken] = useState(false)

  const CHECKS_PER_PAGE = 10

  const checksTotalPages = Math.max(1, Math.ceil(checks.length / CHECKS_PER_PAGE))
  const paginatedChecks = useMemo(() => {
    const start = (checksPage - 1) * CHECKS_PER_PAGE
    return checks.slice(start, start + CHECKS_PER_PAGE)
  }, [checks, checksPage])
  const checksStartIndex = checks.length === 0 ? 0 : (checksPage - 1) * CHECKS_PER_PAGE + 1
  const checksEndIndex = Math.min(checks.length, checksPage * CHECKS_PER_PAGE)

  const hbTotalPages = Math.max(1, Math.ceil(hbEvents.length / CHECKS_PER_PAGE))
  const paginatedHbEvents = useMemo(() => {
    const start = (hbEventsPage - 1) * CHECKS_PER_PAGE
    return hbEvents.slice(start, start + CHECKS_PER_PAGE)
  }, [hbEvents, hbEventsPage])
  const hbStartIndex = hbEvents.length === 0 ? 0 : (hbEventsPage - 1) * CHECKS_PER_PAGE + 1
  const hbEndIndex = Math.min(hbEvents.length, hbEventsPage * CHECKS_PER_PAGE)

  useEffect(() => {
    setChecksPage(1)
    setHbEventsPage(1)
  }, [id])

  // Incidents for this monitor
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [incidentsLoading, setIncidentsLoading] = useState(true)
  const [incidentsError, setIncidentsError] = useState('')

  // SSL Certificate details (HTTP monitors only)
  const [sslDetails, setSslDetails] = useState<SSLDetails | null>(null)
  const [showSslDetails, setShowSslDetails] = useState(false)
  const [sslLoading, setSslLoading] = useState(false)

  // Race condition & timer guards
  const reqSeqRef = useRef(0)
  const isMountedRef = useRef(true)
  const pollTimerRef = useRef<number | null>(null)
  const fullTimerRef = useRef<number | null>(null)
  const unknownStartRef = useRef<number | null>(null)
  const prevStatusRef = useRef<MonitorStatus | null>(null)
  const prevSslStatusRef = useRef<SSLStatus | null>(null)
  const monitorStatusRef = useRef<MonitorStatus | undefined>(undefined)
  const monitorSslStatusRef = useRef<SSLStatus | undefined>(undefined)
  const monitorSslEnabledRef = useRef<boolean | undefined>(undefined)
  const rangeRef = useRef<MetricRange>(range)
  const sslDetailsRef = useRef<SSLDetails | null>(null)
  const monitorLoadedRef = useRef(false)

  monitorStatusRef.current = monitor?.status
  monitorSslStatusRef.current = monitor?.ssl_status
  monitorSslEnabledRef.current = monitor?.ssl_monitoring_enabled
  rangeRef.current = range
  sslDetailsRef.current = sslDetails

  // Dedicated mount lifecycle effect
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  // Load metrics
  const loadMetrics = useCallback(
    async (targetRange?: MetricRange) => {
      const activeRange = targetRange || rangeRef.current
      setMetricsLoading(true)
      setMetricsError('')
      try {
        const res = await getMonitorMetrics(id, activeRange)
        if (isMountedRef.current) {
          setMetrics(res)
        }
      } catch {
        if (isMountedRef.current) {
          setMetricsError('Unable to load performance metrics.')
        }
      } finally {
        if (isMountedRef.current) {
          setMetricsLoading(false)
        }
      }
    },
    [id],
  )

  // Load recent checks
  const loadChecks = useCallback(async () => {
    setChecksLoading(true)
    setChecksError('')
    try {
      const res = await getMonitorChecks(id, 30)
      if (isMountedRef.current) {
        setChecks(res.items || [])
      }
    } catch {
      if (isMountedRef.current) {
        setChecksError('Unable to load recent checks.')
      }
    } finally {
      if (isMountedRef.current) {
        setChecksLoading(false)
      }
    }
  }, [id])

  // Load heartbeat events
  const loadHeartbeatEvents = useCallback(async () => {
    setHbEventsLoading(true)
    setHbEventsError('')
    try {
      const res = await getHeartbeatEvents(id, 30)
      if (isMountedRef.current) {
        setHbEvents(res.items || [])
      }
    } catch {
      if (isMountedRef.current) {
        setHbEventsError('Unable to load heartbeat history.')
      }
    } finally {
      if (isMountedRef.current) {
        setHbEventsLoading(false)
      }
    }
  }, [id])

  // Load incidents for this monitor
  const loadIncidents = useCallback(async () => {
    setIncidentsLoading(true)
    setIncidentsError('')
    try {
      const res = await getIncidents({ monitorId: id, limit: 10 })
      if (isMountedRef.current) {
        setIncidents(res.items || [])
      }
    } catch {
      if (isMountedRef.current) {
        setIncidentsError('Unable to load incident history.')
      }
    } finally {
      if (isMountedRef.current) {
        setIncidentsLoading(false)
      }
    }
  }, [id])

  // Load SSL details
  const loadSSLDetails = useCallback(async () => {
    if (!id) return
    setSslLoading(true)
    try {
      const res = await getMonitorSSL(id)
      if (isMountedRef.current) {
        setSslDetails(res)
      }
    } catch {
      // Non-blocking
    } finally {
      if (isMountedRef.current) {
        setSslLoading(false)
      }
    }
  }, [id])

  // Load core monitor details with transition trigger
  const loadMonitor = useCallback(
    async (isPolling = false) => {
      if (!isPolling) setError('')
      const seq = ++reqSeqRef.current

      try {
        const data = await getMonitor(id)
        if (!isMountedRef.current || seq !== reqSeqRef.current) return

        const prev = prevStatusRef.current
        prevStatusRef.current = data.status

        const prevSsl = prevSslStatusRef.current
        prevSslStatusRef.current = data.ssl_status ?? null

        setMonitor(data)

        const isFirstLoad = !monitorLoadedRef.current
        monitorLoadedRef.current = true

        // Initial load or status transition detected!
        if (isFirstLoad || (prev !== null && prev !== data.status)) {
          loadIncidents()
          if (data.type === 'heartbeat') {
            loadHeartbeatEvents()
          } else {
            loadMetrics(rangeRef.current)
            loadChecks()
          }
        }

        // SSL transition or initial successful load
        if (
          data.ssl_monitoring_enabled &&
          (prevSsl !== data.ssl_status || (data.ssl_status !== 'unknown' && !sslDetailsRef.current))
        ) {
          loadSSLDetails()
        }
      } catch {
        if (!isMountedRef.current || seq !== reqSeqRef.current) return
        if (!isPolling) {
          setError('Unable to reach Raytech Monitor API.')
        }
      }
    },
    [id, loadMetrics, loadChecks, loadHeartbeatEvents, loadIncidents, loadSSLDetails],
  )

  // Polling loop: adaptive status (2s for unknown / pending, 15s for normal)
  useEffect(() => {
    loadMonitor(false)

    const scheduleNextStatus = () => {
      if (pollTimerRef.current !== null) {
        window.clearTimeout(pollTimerRef.current)
        pollTimerRef.current = null
      }

      if (!isMountedRef.current) return
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return
      }

      const isPending = monitorStatusRef.current === 'pending'
      const isSslChecking = Boolean(
        monitorSslEnabledRef.current && monitorSslStatusRef.current === 'unknown',
      )
      const isUnknown = monitorStatusRef.current === 'unknown' || isPending || isSslChecking
      let delay = 15000 // Normal detail polling: 15s

      if (isUnknown) {
        if (unknownStartRef.current === null) {
          unknownStartRef.current = Date.now()
        }
        const elapsed = Date.now() - unknownStartRef.current
        if (elapsed < 45000) {
          delay = 2000 // Fast polling: 2s for unknown / pending (per Section 35)
        } else {
          delay = 15000 // Timeout: drop back to normal 15s
        }
      } else {
        unknownStartRef.current = null
      }

      pollTimerRef.current = window.setTimeout(async () => {
        if (!isMountedRef.current) return
        await loadMonitor(true)
        scheduleNextStatus()
      }, delay)
    }

    scheduleNextStatus()

    // Background interval: 60s for metrics, checks, incidents
    const fullTimer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'hidden') {
        loadMonitor(true)
      }
    }, 60000)
    fullTimerRef.current = fullTimer

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadMonitor(true)
        scheduleNextStatus()
      } else {
        if (pollTimerRef.current !== null) {
          window.clearTimeout(pollTimerRef.current)
          pollTimerRef.current = null
        }
      }
    }

    const handleFocus = () => {
      loadMonitor(true)
      scheduleNextStatus()
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('focus', handleFocus)

    return () => {
      if (pollTimerRef.current !== null) {
        window.clearTimeout(pollTimerRef.current)
        pollTimerRef.current = null
      }
      if (fullTimerRef.current !== null) {
        window.clearInterval(fullTimerRef.current)
        fullTimerRef.current = null
      }
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('focus', handleFocus)
    }
  }, [id, loadMonitor])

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
    const isResuming = payload.is_active === true
    const isPausing = payload.is_active === false

    if (isResuming) {
      // Optimistic update for resume
      unknownStartRef.current = Date.now()
      setMonitor((prev) =>
        prev
          ? {
              ...prev,
              is_active: true,
              status: prev.type === 'heartbeat' ? 'pending' : 'unknown',
              ssl_status: prev.ssl_monitoring_enabled ? 'unknown' : prev.ssl_status,
              last_checked_at: null,
            }
          : null,
      )
      onShowToast('Monitor resumed')
    } else if (isPausing) {
      setMonitor((prev) =>
        prev
          ? {
              ...prev,
              is_active: false,
              status: 'paused',
              ssl_status: prev.ssl_monitoring_enabled ? 'paused' : prev.ssl_status,
            }
          : null,
      )
      onShowToast('Monitor paused')
    }

    try {
      const updated = await updateMonitor(id, payload)
      if (isMountedRef.current) {
        setMonitor((prev) =>
          prev
            ? {
                ...prev,
                ...updated,
                status: isResuming ? (updated.status || (updated.type === 'heartbeat' ? 'pending' : 'unknown')) : updated.status,
              }
            : null,
        )
        if (!isResuming && !isPausing) {
          onShowToast('Monitor updated')
        }
      }
    } catch (e) {
      if (isMountedRef.current) {
        setError(e instanceof Error ? e.message : 'Failed to update monitor.')
      }
    } finally {
      if (isMountedRef.current) {
        setUpdatingStatus(false)
      }
    }
  }

  const handleRotateToken = async () => {
    if (
      !window.confirm(
        'Rotating this token will immediately invalidate the current heartbeat URL.\n\nAny scripts or scheduled jobs using the old URL will fail to authenticate until updated.\n\nAre you sure you want to rotate the token?',
      )
    ) {
      return
    }

    setRotatingToken(true)
    try {
      const res = await regenerateHeartbeatToken(id)
      setRotatedToken(res.heartbeat_token)
      onShowToast('Heartbeat token rotated')
      loadHeartbeatEvents()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to rotate token.')
    } finally {
      setRotatingToken(false)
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
            {monitor.type === 'heartbeat' ? 'HEARTBEAT MONITOR' : 'MONITOR'} / {String(monitor.id).slice(0, 8)}
          </span>
          <h2>{monitor.name}</h2>
          {monitor.type === 'heartbeat' ? (
            <div style={{ marginTop: 4 }}>
              <span className="type-badge heartbeat" style={{ display: 'inline-block' }}>
                HEARTBEAT INGESTION
              </span>
              {monitor.description && (
                <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 0' }}>
                  {monitor.description}
                </p>
              )}
            </div>
          ) : (
            <a href={monitor.url || ''} target="_blank" rel="noreferrer">
              {monitor.url || ''}
              <ExternalLink size={13} />
            </a>
          )}
        </div>
        <StatusBadge status={monitor.status} />
      </div>

      {monitor.is_restricted_by_plan && (
        <div className="mb-4 p-3 rounded-[var(--radius)] border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200 flex items-start gap-2.5">
          <CircleAlert size={15} className="shrink-0 mt-0.5 text-amber-400" />
          <div>
            <strong className="block font-medium text-amber-300 mb-0.5">Restricted by Plan Limits</strong>
            <p className="text-[11px] text-[var(--muted)] m-0 leading-relaxed">
              This monitor exceeds active Free tier limits (3 HTTP / 1 Heartbeat). All historical metrics and configuration remain saved. Automated checks are paused until you reactivate Pro or remove older monitors.
            </p>
          </div>
        </div>
      )}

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

      {monitor.type === 'heartbeat' ? (
        <>
          {/* Heartbeat Status Banner if Pending */}
          {monitor.status === 'pending' && (
            <div className="ssl-alert-box" style={{ borderColor: 'var(--cyan)', background: 'rgba(0, 240, 255, 0.05)', color: 'var(--cyan)', marginBottom: 20 }}>
              <Clock3 size={16} />
              <div>
                <strong style={{ display: 'block', fontSize: 13, color: 'var(--text)' }}>Waiting for first heartbeat</strong>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  Send your first heartbeat after your scheduled job completes successfully to activate deadline monitoring.
                </span>
              </div>
            </div>
          )}

          {/* Heartbeat Status Banner if Missed */}
          {monitor.status === 'missed' && (
            <div className="ssl-alert-box red" style={{ marginBottom: 20 }}>
              <ShieldAlert size={16} />
              <div>
                <strong style={{ display: 'block', fontSize: 13, color: 'var(--red)' }}>Expected heartbeat not received</strong>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  The deadline passed without a ping. An incident is open and will automatically resolve when the next heartbeat arrives.
                </span>
              </div>
            </div>
          )}

          {/* Heartbeat Status | Configuration */}
          <div className="detail-grid">
            <div className="detail-block">
              <span className="eyebrow">CURRENT STATUS</span>
              <strong className="big-status">
                <span
                  className={`state-dot ${
                    monitor.status === 'missed'
                      ? 'down'
                      : monitor.status === 'healthy'
                        ? ''
                        : monitor.status === 'pending'
                          ? 'unknown'
                          : 'paused'
                  }`}
                />
                <span className="status-text-transition">
                  {statusMeta[monitor.status]?.label || 'Pending'}
                </span>
              </strong>

              <div className="snapshot-grid">
                <div>
                  <span>Last heartbeat</span>
                  <strong className="status-text-transition">
                    {monitor.last_heartbeat_at ? formatRelativeTime(monitor.last_heartbeat_at) : 'Waiting for ping'}
                  </strong>
                </div>
                <div>
                  <span>Next expected</span>
                  <strong className="status-text-transition">
                    {monitor.status === 'pending' ? 'Pending first ping' : formatTimeUntil(monitor.next_expected_at)}
                  </strong>
                </div>
                <div>
                  <span>Grace period</span>
                  <strong className="status-text-transition">
                    {formatHeartbeatInterval(monitor.grace_period_seconds)}
                  </strong>
                </div>
                <div>
                  <span>Deadline</span>
                  <strong className="status-text-transition" title={monitor.deadline_at ? formatAbsoluteTime(monitor.deadline_at) : undefined}>
                    {monitor.status === 'pending' || !monitor.deadline_at
                      ? 'Pending first ping'
                      : formatAbsoluteTime(monitor.deadline_at)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="detail-block">
              <span className="eyebrow">CONFIGURATION</span>
              <div className="config-list">
                <div>
                  <span>Expected interval</span>
                  <strong>{formatHeartbeatInterval(monitor.expected_interval_seconds)}</strong>
                </div>
                <div>
                  <span>Grace period</span>
                  <strong>{formatHeartbeatInterval(monitor.grace_period_seconds)}</strong>
                </div>
                <div>
                  <span>Created at</span>
                  <strong style={{ fontSize: 11 }}>
                    {monitor.created_at ? formatAbsoluteTime(monitor.created_at) : '—'}
                  </strong>
                </div>
                <div>
                  <span>Last updated</span>
                  <strong style={{ fontSize: 11 }}>
                    {monitor.updated_at ? formatAbsoluteTime(monitor.updated_at) : '—'}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Ingestion Endpoint Card */}
          <div className="ssl-card" style={{ marginTop: 24 }}>
            <div className="ssl-card-head">
              <div>
                <span className="eyebrow">INGESTION ENDPOINT</span>
                <h3>Heartbeat URL & Bearer Token</h3>
              </div>
              <button
                type="button"
                className="secondary-button"
                style={{ fontSize: 11, padding: '5px 10px' }}
                disabled={rotatingToken}
                onClick={handleRotateToken}
              >
                <RefreshCw size={12} className={rotatingToken ? 'spin' : ''} />
                {rotatingToken ? 'Rotating...' : 'Rotate Token'}
              </button>
            </div>

            <p style={{ fontSize: 13, color: 'var(--muted)', margin: '8px 0 14px' }}>
              Your secret token was displayed at creation. The endpoint accepts <code style={{ color: 'var(--cyan)' }}>POST</code> requests without authentication headers.
            </p>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', width: '100%', minWidth: 0 }}>
              <input
                readOnly
                value={`${getApiBaseUrl()}/heartbeat/••••••••••••••••••••••••••••••••`}
                style={{ fontFamily: 'monospace', fontSize: 11, background: '#090d16', flex: 1, minWidth: 0, boxSizing: 'border-box', letterSpacing: '0.1em' }}
              />
            </div>

            <div style={{ marginTop: 16 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 4 }}>
                Integration Example (cURL)
              </span>
              <pre className="secret-box" style={{ margin: 0, fontSize: 11, lineHeight: 1.5 }}>
                {`curl -fsS -X POST "${getApiBaseUrl()}/heartbeat/YOUR_SECRET_TOKEN"`}
              </pre>
            </div>
          </div>

          {/* 01 Recent Heartbeat Events */}
          <div className="detail-section">
            <div className="detail-section-head">
              <div className="detail-section-title">
                <span className="eyebrow">01 / HISTORY</span>
                <h3>Recent Heartbeat Events</h3>
              </div>
              <button
                type="button"
                className="secondary-button"
                style={{ padding: '5px 9px', fontSize: 11 }}
                onClick={() => loadHeartbeatEvents()}
              >
                <RefreshCw size={12} />
                Refresh
              </button>
            </div>

            {hbEventsError ? (
              <ErrorBanner message={hbEventsError} retry={() => loadHeartbeatEvents()} />
            ) : hbEventsLoading ? (
              <SkeletonList />
            ) : hbEvents.length ? (
              <div className="checks-table-wrap">
                <div className="checks-table-head">
                  <span>TIME</span>
                  <span>EVENT</span>
                  <span>IP / ORIGIN</span>
                  <span>RESULT</span>
                </div>
                {paginatedHbEvents.map((ev) => {
                  const meta = hbEventMeta[ev.event_type] || {
                    label: ev.event_type,
                    result: ev.event_type,
                    className: 'muted',
                  }
                  return (
                    <div key={ev.id} className="check-item-row">
                      <span title={formatAbsoluteTime(ev.received_at)} className="mono">
                        {formatTimeWithSeconds(ev.received_at)}
                      </span>
                      <span>{meta.label}</span>
                      <span className="mono" style={{ color: 'var(--muted)' }}>
                        {ev.ip_address || '—'}
                      </span>
                      <div className="check-result-cell">
                        <span className={`check-dot ${meta.className}`} />
                        <span>{meta.result}</span>
                      </div>
                    </div>
                  )
                })}

                {/* Pagination Controls */}
                {hbEvents.length > CHECKS_PER_PAGE && (
                  <div className="table-pagination">
                    <span className="table-pagination-info">
                      Showing {hbStartIndex}–{hbEndIndex} of {hbEvents.length} events
                    </span>
                    <div className="table-pagination-controls">
                      <button
                        type="button"
                        className="table-pagination-btn"
                        disabled={hbEventsPage <= 1}
                        onClick={() => setHbEventsPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft size={12} />
                        Prev
                      </button>
                      <span className="table-pagination-page">
                        {hbEventsPage} / {hbTotalPages}
                      </span>
                      <button
                        type="button"
                        className="table-pagination-btn"
                        disabled={hbEventsPage >= hbTotalPages}
                        onClick={() => setHbEventsPage((p) => Math.min(hbTotalPages, p + 1))}
                      >
                        Next
                        <ChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Empty
                title="No heartbeat events recorded yet."
                copy="Pings to the ingestion endpoint will appear here once your job runs."
              />
            )}
          </div>

          {/* 02 Incident History */}
          <div className="detail-section">
            <div className="detail-section-head">
              <div className="detail-section-title">
                <span className="eyebrow">02 / INCIDENTS</span>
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
        </>
      ) : (
        <>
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
                        : monitor.status === 'unknown'
                          ? 'unknown'
                          : ''
                  }`}
                />
                <span className="status-text-transition">
                  {monitor.status === 'unknown'
                    ? 'Waiting for first check'
                    : statusMeta[monitor.status]?.label || 'Unknown'}
                </span>
              </strong>

              <div className="snapshot-grid">
                <div>
                  <span>HTTP status</span>
                  <strong className="status-text-transition">
                    {monitor.last_http_status ?? '—'}
                  </strong>
                </div>
                <div>
                  <span>Response time</span>
                  <strong className="status-text-transition">
                    {formatResponseTime(monitor.last_response_ms)}
                  </strong>
                </div>
                <div>
                  <span>Last checked</span>
                  <strong className="status-text-transition">
                    {monitor.status === 'unknown'
                      ? 'Waiting for first check'
                      : formatRelativeTime(monitor.last_checked_at)}
                  </strong>
                </div>
                <div>
                  <span>Next check</span>
                  <strong className="status-text-transition" title={nextCheck.tooltip}>
                    {monitor.status === 'unknown'
                      ? 'Waiting for first check'
                      : nextCheck.label}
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

          {/* SSL Certificate Card */}
          <div className="ssl-card">
            <div className="ssl-card-head">
              <div>
                <span className="eyebrow">SSL CERTIFICATE</span>
                <h3>Certificate Validity</h3>
              </div>
              {monitor.ssl_monitoring_enabled && (
                <SSLStatusBadge status={monitor.ssl_status} />
              )}
            </div>

            {!monitor.ssl_monitoring_enabled ? (
              <div style={{ color: 'var(--muted)', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <span>SSL certificate monitoring is disabled for this monitor.</span>
                <button
                  type="button"
                  className="secondary-button"
                  style={{ fontSize: 11, padding: '5px 10px' }}
                  onClick={() => setEditing(true)}
                >
                  <Lock size={13} />
                  Configure SSL
                </button>
              </div>
            ) : monitor.ssl_status === 'unknown' ? (
              <div style={{ padding: '8px 0', display: 'flex', alignItems: 'center', gap: 10, color: 'var(--cyan)' }}>
                <span className="loading-mark" style={{ width: 16, height: 16, borderWidth: 1 }} />
                <span style={{ font: '12px monospace' }}>Checking certificate...</span>
              </div>
            ) : (
              <>
                <div className="ssl-grid">
                  <div className="ssl-item">
                    <span>STATUS</span>
                    <strong style={{ color: monitor.ssl_status === 'valid' ? 'var(--green)' : monitor.ssl_status === 'expiring_soon' ? 'var(--amber)' : (monitor.ssl_status === 'expired' || monitor.ssl_status === 'invalid') ? 'var(--red)' : 'var(--text)' }}>
                      {sslStatusMeta[monitor.ssl_status || 'unknown']?.label || 'Unknown'}
                    </strong>
                  </div>
                  <div className="ssl-item">
                    <span>EXPIRES</span>
                    <strong>{formatSSLExpiry(monitor.ssl_expires_at)}</strong>
                  </div>
                  <div className={`ssl-item ${monitor.ssl_status === 'expiring_soon' ? 'expiring' : monitor.ssl_status === 'expired' ? 'expired' : ''}`}>
                    <span>REMAINING</span>
                    <strong>
                      {formatSSLDaysRemaining(monitor.ssl_expires_at, monitor.ssl_days_remaining)}
                    </strong>
                  </div>
                  <div className="ssl-item">
                    <span>ISSUER</span>
                    <strong title={monitor.ssl_issuer || ''}>{monitor.ssl_issuer || '—'}</strong>
                  </div>
                </div>

                {/* Alert boxes for warnings / errors */}
                {monitor.ssl_status === 'expiring_soon' && (
                  <div className="ssl-alert-box amber">
                    <ShieldAlert size={16} />
                    <span>
                      Certificate is expiring soon: {formatSSLDaysRemaining(monitor.ssl_expires_at, monitor.ssl_days_remaining)} remaining (warning threshold: {monitor.ssl_warning_days} days).
                    </span>
                  </div>
                )}

                {monitor.ssl_status === 'expired' && (
                  <div className="ssl-alert-box red">
                    <ShieldAlert size={16} />
                    <span>
                      Certificate expired on {formatSSLExpiry(monitor.ssl_expires_at)}. Immediate renewal is required.
                    </span>
                  </div>
                )}

                {monitor.ssl_status === 'invalid' && (
                  <div className="ssl-alert-box red">
                    <ShieldAlert size={16} />
                    <span>
                      Certificate validation failed: {monitor.ssl_error_message || 'Untrusted certificate authority or hostname mismatch.'}
                    </span>
                  </div>
                )}

                {monitor.ssl_status === 'check_failed' && (
                  <div className="ssl-alert-box amber">
                    <CircleAlert size={16} />
                    <span>
                      SSL check failed: {monitor.ssl_error_message || 'Unable to establish TLS connection.'}
                    </span>
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
                  <span className="muted" style={{ font: '10px monospace' }}>
                    Last checked: {formatRelativeTime(monitor.ssl_last_checked_at)}
                  </span>
                  <button
                    type="button"
                    className="ssl-details-toggle"
                    onClick={() => {
                      if (!showSslDetails && !sslDetails) {
                        loadSSLDetails()
                      }
                      setShowSslDetails(!showSslDetails)
                    }}
                  >
                    <Lock size={12} />
                    {showSslDetails ? 'Hide certificate details' : 'View certificate details'}
                    <ChevronRight size={13} style={{ transform: showSslDetails ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s ease' }} />
                  </button>
                </div>

                {showSslDetails && (
                  <div className="ssl-expanded-grid">
                    <div className="ssl-detail-row">
                      <span>SUBJECT</span>
                      <strong>{sslDetails?.subject || monitor.ssl_subject || formatHostname(monitor.url || '')}</strong>
                    </div>
                    <div className="ssl-detail-row">
                      <span>ISSUER</span>
                      <strong>{sslDetails?.issuer || monitor.ssl_issuer || '—'}</strong>
                    </div>
                    <div className="ssl-detail-row">
                      <span>HOSTNAME / PORT</span>
                      <strong>{formatHostname(monitor.url || '')}:443</strong>
                    </div>
                    <div className="ssl-detail-row">
                      <span>VALID FROM</span>
                      <strong>{formatAbsoluteTime(sslDetails?.valid_from || monitor.ssl_valid_from)}</strong>
                    </div>
                    <div className="ssl-detail-row">
                      <span>VALID UNTIL</span>
                      <strong>{formatAbsoluteTime(sslDetails?.expires_at || monitor.ssl_expires_at)}</strong>
                    </div>
                    <div className="ssl-detail-row">
                      <span>SERIAL NUMBER</span>
                      <strong>{sslDetails?.serial_number || monitor.ssl_serial_number || '—'}</strong>
                    </div>
                    <div className="ssl-detail-row" style={{ gridColumn: 'span 2' }}>
                      <span>SHA-256 FINGERPRINT</span>
                      <strong>{sslDetails?.fingerprint_sha256 || monitor.ssl_fingerprint_sha256 || '—'}</strong>
                    </div>
                    {monitor.ssl_last_successful_check_at && (
                      <div className="ssl-detail-row">
                        <span>LAST SUCCESSFUL CHECK</span>
                        <strong>{formatAbsoluteTime(monitor.ssl_last_successful_check_at)}</strong>
                      </div>
                    )}
                    {monitor.ssl_error_message && (
                      <div className="ssl-detail-row" style={{ gridColumn: 'span 2' }}>
                        <span>VALIDATION MESSAGE</span>
                        <strong style={{ color: 'var(--red)' }}>{monitor.ssl_error_message}</strong>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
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
                {paginatedChecks.map((chk) => (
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

                {/* Pagination Controls */}
                {checks.length > CHECKS_PER_PAGE && (
                  <div className="table-pagination">
                    <span className="table-pagination-info">
                      Showing {checksStartIndex}–{checksEndIndex} of {checks.length} checks
                    </span>
                    <div className="table-pagination-controls">
                      <button
                        type="button"
                        className="table-pagination-btn"
                        disabled={checksPage <= 1}
                        onClick={() => setChecksPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft size={12} />
                        Prev
                      </button>
                      <span className="table-pagination-page">
                        {checksPage} / {checksTotalPages}
                      </span>
                      <button
                        type="button"
                        className="table-pagination-btn"
                        disabled={checksPage >= checksTotalPages}
                        onClick={() => setChecksPage((p) => Math.min(checksTotalPages, p + 1))}
                      >
                        Next
                        <ChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                )}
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
        </>
      )}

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

      {rotatedToken && (
        <HeartbeatSecretDisplayModal
          token={rotatedToken}
          title="Heartbeat Token Rotated"
          subtitle="Your old token was invalidated immediately. Update your scripts and cron jobs with the new endpoint URL."
          onClose={() => setRotatedToken(null)}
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
  const [oauthError, setOauthError] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const err = params.get('error')
      if (err) {
        if (err === 'access_denied') {
          setOauthError('Google Sign-In was cancelled. Please authorize your Google account to access Raytech Monitor.')
        } else if (err === 'auth_failed' || err === 'oauth_failed') {
          setOauthError('Google authentication failed. Please try again.')
        } else {
          setOauthError(`Sign-in was not completed (${err}). Please try again.`)
        }
      }
    }
  }, [])

  const login = () => {
    window.location.href = `${getApiBaseUrl()}/auth/google/login`
  }

  return (
    <main className="login-shell">
      <div className="login-grid" />
      <div className="login-content">
        <div className="brand login-brand">
          <Link
            href="/"
            className="flex items-center gap-2 font-mono text-xs tracking-widest text-[#69737c] no-underline select-none"
          >
            <span>RAYTECH</span>
            <span className="text-[#3f4a52]">/</span>
            <strong className="font-semibold text-[#eafcff]">MONITOR</strong>
          </Link>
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

        {oauthError && (
          <div
            role="alert"
            style={{
              padding: '11px 14px',
              margin: '0 0 20px',
              borderRadius: 'var(--radius)',
              border: '1px solid #7f1d1d',
              background: '#450a0a',
              color: '#fecaca',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              textAlign: 'left',
              lineHeight: 1.4,
            }}
          >
            <CircleAlert size={16} className="shrink-0 text-rose-400" />
            <span>{oauthError}</span>
          </div>
        )}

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
