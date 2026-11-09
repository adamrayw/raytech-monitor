'use client'

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Database,
  HardDrive,
  RefreshCw,
  ServerCog,
  ShieldX,
} from 'lucide-react'
import {
  getAdminFeedback,
  getAdminOverview,
  getAdminPayments,
  getAdminProductAnalytics,
  getAdminSoftLaunch,
  getAdminUsers,
  type AdminFeedbackItem,
  type AdminMetricGroup,
  type AdminOverview,
  type AdminPaymentFilters,
  type AdminPaymentItem,
  type AdminProductAnalytics,
  type AdminSoftLaunch,
  type AdminUserItem,
  type User,
} from '@/lib/api'
import {
  FeedbackPanel,
  ProductAnalyticsPanel,
  SoftLaunchPanel,
} from '@/components/admin/product-insights'

const PAGE_SIZE = 20
const overviewSections: Array<{
  key: keyof AdminOverview
  title: string
  description: string
}> = [
  { key: 'users', title: 'Users', description: 'Accounts and administrator access' },
  { key: 'payments', title: 'Payments & revenue', description: 'Backend-recorded payment totals' },
  { key: 'subscriptions', title: 'Subscriptions', description: 'Current plan distribution and state' },
  { key: 'monitoring', title: 'Monitoring', description: 'Monitor, check, and incident activity' },
  { key: 'infrastructure', title: 'Infrastructure', description: 'Service health reported by the API' },
]

function readableKey(key: string): string {
  return key.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatMetric(key: string, value: string | number | boolean | null): string {
  if (value === null || value === '') return 'Unavailable'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'number' && /(revenue|amount)/i.test(key)) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(value)
  }
  if (typeof value === 'number') return new Intl.NumberFormat('en-US').format(value)
  return value
}

function formatDate(value?: string | null): string {
  if (!value) return 'Not provided'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date)
}

function formatAmount(amount?: number | null, currency = 'IDR'): string {
  if (amount === null || amount === undefined) return 'Not provided'
  try {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount)
  } catch {
    return `${currency} ${new Intl.NumberFormat('en-US').format(amount)}`
  }
}

function AdminError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="admin-error" role="alert">
      <AlertTriangle size={16} aria-hidden="true" />
      <span>{message}</span>
      <button type="button" onClick={retry}>Retry</button>
    </div>
  )
}

function OverviewGroup({ title, description, data, infrastructure }: {
  title: string
  description: string
  data: AdminMetricGroup
  infrastructure?: boolean
}) {
  const entries = Object.entries(data || {})
  const hasBackup = entries.some(([key]) => key.toLowerCase().includes('backup'))
  const visibleEntries = infrastructure && !hasBackup
    ? [...entries, ['backup', 'Unknown'] as const]
    : entries

  return (
    <section className="admin-metric-group">
      <div className="admin-section-head">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        {infrastructure && <ServerCog size={17} aria-hidden="true" />}
      </div>
      {visibleEntries.length === 0 ? (
        <p className="admin-inline-empty">No metrics were returned for this category.</p>
      ) : (
        <dl className="admin-metric-list">
          {visibleEntries.map(([key, value]) => (
            <div key={key}>
              <dt>{readableKey(key)}</dt>
              <dd>{formatMetric(key, value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

function Pagination({ offset, count, onChange }: {
  offset: number
  count: number
  onChange: (offset: number) => void
}) {
  const start = count === 0 ? 0 : offset + 1
  const end = Math.min(offset + PAGE_SIZE, count)
  return (
    <div className="admin-pagination">
      <span>{start}-{end} of {count}</span>
      <div>
        <button
          type="button"
          aria-label="Previous page"
          disabled={offset === 0}
          onClick={() => onChange(Math.max(0, offset - PAGE_SIZE))}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Next page"
          disabled={offset + PAGE_SIZE >= count}
          onClick={() => onChange(offset + PAGE_SIZE)}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export default function AdminView({ user }: { user: User }) {
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [payments, setPayments] = useState<AdminPaymentItem[]>([])
  const [paymentCount, setPaymentCount] = useState(0)
  const [users, setUsers] = useState<AdminUserItem[]>([])
  const [userCount, setUserCount] = useState(0)
  const [productAnalytics, setProductAnalytics] = useState<AdminProductAnalytics | null>(null)
  const [softLaunch, setSoftLaunch] = useState<AdminSoftLaunch | null>(null)
  const [feedback, setFeedback] = useState<AdminFeedbackItem[]>([])
  const [feedbackCount, setFeedbackCount] = useState(0)
  const [softLaunchCheckedAt, setSoftLaunchCheckedAt] = useState<Date | null>(null)
  const [paymentOffset, setPaymentOffset] = useState(0)
  const [userOffset, setUserOffset] = useState(0)
  const [filters, setFilters] = useState<AdminPaymentFilters>({})
  const [draftFilters, setDraftFilters] = useState<AdminPaymentFilters>({})
  const [overviewLoading, setOverviewLoading] = useState(true)
  const [paymentsLoading, setPaymentsLoading] = useState(true)
  const [usersLoading, setUsersLoading] = useState(true)
  const [productAnalyticsLoading, setProductAnalyticsLoading] = useState(true)
  const [softLaunchLoading, setSoftLaunchLoading] = useState(true)
  const [feedbackLoading, setFeedbackLoading] = useState(true)
  const [overviewError, setOverviewError] = useState<string | null>(null)
  const [paymentsError, setPaymentsError] = useState<string | null>(null)
  const [usersError, setUsersError] = useState<string | null>(null)
  const [productAnalyticsError, setProductAnalyticsError] = useState<string | null>(null)
  const [softLaunchError, setSoftLaunchError] = useState<string | null>(null)
  const [feedbackError, setFeedbackError] = useState<string | null>(null)

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true)
    setOverviewError(null)
    try {
      setOverview(await getAdminOverview())
    } catch (error) {
      setOverviewError(error instanceof Error ? error.message : 'Unable to load admin overview.')
    } finally {
      setOverviewLoading(false)
    }
  }, [])

  const loadPayments = useCallback(async () => {
    setPaymentsLoading(true)
    setPaymentsError(null)
    try {
      const response = await getAdminPayments({
        ...filters,
        limit: PAGE_SIZE,
        offset: paymentOffset,
      })
      setPayments(response.items)
      setPaymentCount(response.count)
    } catch (error) {
      setPaymentsError(error instanceof Error ? error.message : 'Unable to load payments.')
    } finally {
      setPaymentsLoading(false)
    }
  }, [filters, paymentOffset])

  const loadUsers = useCallback(async () => {
    setUsersLoading(true)
    setUsersError(null)
    try {
      const response = await getAdminUsers(PAGE_SIZE, userOffset)
      setUsers(response.items)
      setUserCount(response.count)
    } catch (error) {
      setUsersError(error instanceof Error ? error.message : 'Unable to load users.')
    } finally {
      setUsersLoading(false)
    }
  }, [userOffset])

  const loadProductAnalytics = useCallback(async () => {
    setProductAnalyticsLoading(true)
    setProductAnalyticsError(null)
    try {
      setProductAnalytics(await getAdminProductAnalytics())
    } catch (error) {
      setProductAnalyticsError(error instanceof Error ? error.message : 'Unable to load product analytics.')
    } finally {
      setProductAnalyticsLoading(false)
    }
  }, [])

  const loadSoftLaunch = useCallback(async () => {
    setSoftLaunchLoading(true)
    setSoftLaunchError(null)
    try {
      setSoftLaunch(await getAdminSoftLaunch())
      setSoftLaunchCheckedAt(new Date())
    } catch (error) {
      setSoftLaunchError(error instanceof Error ? error.message : 'Unable to check soft-launch health.')
    } finally {
      setSoftLaunchLoading(false)
    }
  }, [])

  const loadFeedback = useCallback(async () => {
    setFeedbackLoading(true)
    setFeedbackError(null)
    try {
      const response = await getAdminFeedback(10, 0)
      setFeedback(response.items)
      setFeedbackCount(response.count)
    } catch (error) {
      setFeedbackError(error instanceof Error ? error.message : 'Unable to load feedback.')
    } finally {
      setFeedbackLoading(false)
    }
  }, [])

  useEffect(() => { void loadOverview() }, [loadOverview])
  useEffect(() => { void loadPayments() }, [loadPayments])
  useEffect(() => { void loadUsers() }, [loadUsers])
  useEffect(() => { void loadProductAnalytics() }, [loadProductAnalytics])
  useEffect(() => { void loadFeedback() }, [loadFeedback])
  useEffect(() => {
    void loadSoftLaunch()
    const interval = window.setInterval(() => { void loadSoftLaunch() }, 30_000)
    return () => window.clearInterval(interval)
  }, [loadSoftLaunch])

  const forbidden = !user.is_admin
  const isBackendForbidden = useMemo(
    () => [
      overviewError,
      paymentsError,
      usersError,
      productAnalyticsError,
      softLaunchError,
      feedbackError,
    ].some((message) => message?.toLowerCase().includes('forbidden')),
    [
      overviewError,
      paymentsError,
      usersError,
      productAnalyticsError,
      softLaunchError,
      feedbackError,
    ],
  )

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPaymentOffset(0)
    setFilters(draftFilters)
  }

  if (forbidden) {
    return (
      <section className="admin-forbidden" aria-labelledby="admin-forbidden-title">
        <ShieldX size={28} aria-hidden="true" />
        <span className="eyebrow">ACCESS CONTROL</span>
        <h2 id="admin-forbidden-title">Administrator access required</h2>
        <p>This route is not available to your account. The admin API also enforces this permission.</p>
      </section>
    )
  }

  return (
    <div className="page-section admin-view">
      <div className="page-intro admin-intro">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h2>Operations overview</h2>
          <p>Read-only account, billing, monitoring, and infrastructure records.</p>
        </div>
        <button type="button" className="secondary-button admin-refresh" onClick={() => {
          void loadOverview()
          void loadPayments()
          void loadUsers()
          void loadProductAnalytics()
          void loadSoftLaunch()
          void loadFeedback()
        }}>
          <RefreshCw size={15} aria-hidden="true" />
          Refresh data
        </button>
      </div>

      {isBackendForbidden && (
        <div className="admin-error" role="alert">
          <ShieldX size={16} aria-hidden="true" />
          <span>The backend refused this admin request.</span>
        </div>
      )}

      <section className="admin-overview" aria-labelledby="admin-overview-heading">
        <div className="admin-block-title">
          <div>
            <span className="eyebrow">LIVE BACKEND DATA</span>
            <h2 id="admin-overview-heading">Overview metrics</h2>
          </div>
          <Database size={18} aria-hidden="true" />
        </div>
        {overviewError ? (
          <AdminError message={overviewError} retry={() => void loadOverview()} />
        ) : overviewLoading || !overview ? (
          <div className="admin-loading" role="status"><RefreshCw size={16} aria-hidden="true" /> Loading overview metrics...</div>
        ) : (
          <div className="admin-overview-grid">
            {overviewSections.map((section) => (
              <OverviewGroup
                key={section.key}
                title={section.title}
                description={section.description}
                data={overview[section.key] || {}}
                infrastructure={section.key === 'infrastructure'}
              />
            ))}
          </div>
        )}
      </section>

      <section className="admin-data-block admin-product-block" aria-labelledby="admin-product-heading">
        <div className="admin-block-title">
          <div>
            <span className="eyebrow">PRODUCT SIGNALS</span>
            <h2 id="admin-product-heading">Product analytics</h2>
          </div>
        </div>
        <ProductAnalyticsPanel
          data={productAnalytics}
          loading={productAnalyticsLoading}
          error={productAnalyticsError}
          retry={() => void loadProductAnalytics()}
        />
      </section>

      <SoftLaunchPanel
        data={softLaunch}
        loading={softLaunchLoading}
        error={softLaunchError}
        lastCheckedAt={softLaunchCheckedAt}
        retry={() => void loadSoftLaunch()}
      />

      <FeedbackPanel
        items={feedback}
        count={feedbackCount}
        loading={feedbackLoading}
        error={feedbackError}
        retry={() => void loadFeedback()}
      />

      <section className="admin-data-block" aria-labelledby="admin-payments-heading">
        <div className="admin-block-title">
          <div>
            <span className="eyebrow">READ ONLY</span>
            <h2 id="admin-payments-heading">Payments</h2>
          </div>
          <span>{paymentCount} records</span>
        </div>
        <form className="admin-filters" onSubmit={applyFilters}>
          <label>Provider<input value={draftFilters.provider || ''} onChange={(event) => setDraftFilters((current) => ({ ...current, provider: event.target.value }))} placeholder="All providers" /></label>
          <label>Status<select value={draftFilters.status || ''} onChange={(event) => setDraftFilters((current) => ({ ...current, status: event.target.value }))}><option value="">All statuses</option><option value="PENDING">Pending</option><option value="PAID">Paid</option><option value="FAILED">Failed</option><option value="EXPIRED">Expired</option><option value="CANCELED">Canceled</option></select></label>
          <label>Mode<input value={draftFilters.mode || ''} onChange={(event) => setDraftFilters((current) => ({ ...current, mode: event.target.value }))} placeholder="All modes" /></label>
          <label>From<input type="date" value={draftFilters.date_from || ''} onChange={(event) => setDraftFilters((current) => ({ ...current, date_from: event.target.value }))} /></label>
          <label>To<input type="date" value={draftFilters.date_to || ''} onChange={(event) => setDraftFilters((current) => ({ ...current, date_to: event.target.value }))} /></label>
          <button type="submit" className="primary-button">Apply filters</button>
          <button type="button" className="secondary-button" onClick={() => { setDraftFilters({}); setFilters({}); setPaymentOffset(0) }}>Clear</button>
        </form>

        {paymentsError ? <AdminError message={paymentsError} retry={() => void loadPayments()} /> : paymentsLoading ? (
          <div className="admin-loading" role="status"><RefreshCw size={16} aria-hidden="true" /> Loading payments...</div>
        ) : payments.length === 0 ? (
          <div className="admin-empty"><HardDrive size={20} aria-hidden="true" /><strong>No matching payments</strong><span>Change the filters or wait for payment records to arrive.</span></div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Transaction</th><th>User</th><th>Provider</th><th>Mode</th><th>Amount</th><th>Status</th><th>Reference</th><th>Created</th><th>Paid</th></tr></thead>
              <tbody>{payments.map((payment) => (
                <tr key={payment.id}>
                  <td data-label="Transaction">{payment.id}<span>{payment.external_id || payment.order_id || 'No order ID'}</span></td>
                  <td data-label="User">{payment.user_email || payment.user_id || 'Not provided'}</td>
                  <td data-label="Provider">{payment.provider || 'Not provided'}</td>
                  <td data-label="Mode">{payment.provider_mode || payment.mode || 'Not provided'}</td>
                  <td data-label="Amount">{formatAmount(payment.amount, payment.currency || 'IDR')}</td>
                  <td data-label="Status"><span className="admin-status">{payment.status || 'Unknown'}</span></td>
                  <td data-label="Reference">{payment.payment_reference || 'Not provided'}</td>
                  <td data-label="Created">{formatDate(payment.created_at)}</td>
                  <td data-label="Paid">{formatDate(payment.paid_at)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {!paymentsError && <Pagination offset={paymentOffset} count={paymentCount} onChange={setPaymentOffset} />}
      </section>

      <section className="admin-data-block" aria-labelledby="admin-users-heading">
        <div className="admin-block-title">
          <div><span className="eyebrow">READ ONLY</span><h2 id="admin-users-heading">Users</h2></div>
          <span>{userCount} records</span>
        </div>
        {usersError ? <AdminError message={usersError} retry={() => void loadUsers()} /> : usersLoading ? (
          <div className="admin-loading" role="status"><RefreshCw size={16} aria-hidden="true" /> Loading users...</div>
        ) : users.length === 0 ? (
          <div className="admin-empty"><strong>No users returned</strong><span>The backend returned an empty user collection.</span></div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>User</th><th>Role</th><th>Launch cohort</th><th>Plan</th><th>Pro expiration</th><th>HTTP</th><th>Heartbeats</th><th>Status pages</th><th>Created</th></tr></thead>
              <tbody>{users.map((item) => (
                <tr key={item.id}>
                  <td data-label="User"><strong>{item.name || 'Unnamed user'}</strong><span>{item.email || 'Email not provided'}</span></td>
                  <td data-label="Role">{item.is_admin ? 'Admin' : 'User'}</td>
                  <td data-label="Launch cohort">{item.launch_cohort || 'Not assigned'}</td>
                  <td data-label="Plan">{item.plan || 'Not provided'}<span>{item.subscription_status || 'No subscription status'}</span></td>
                  <td data-label="Pro expiration">{formatDate(item.pro_expires_at)}</td>
                  <td data-label="HTTP monitors">{item.monitor_count ?? 'Not provided'}</td>
                  <td data-label="Heartbeats">{item.heartbeat_count ?? 'Not provided'}</td>
                  <td data-label="Status pages">{item.status_page_count ?? 'Not provided'}</td>
                  <td data-label="Created">{formatDate(item.created_at)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {!usersError && <Pagination offset={userOffset} count={userCount} onChange={setUserOffset} />}
      </section>
    </div>
  )
}
