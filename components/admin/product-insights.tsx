'use client'

import type {
  AdminFeedbackItem,
  AdminProductAnalytics,
  AdminSoftLaunch,
  RatioMetric,
  RetentionMetric,
} from '@/lib/api'

type DataStateProps = {
  message: string
  retry?: () => void
  role?: 'alert' | 'status'
}

function DataState({ message, retry, role = 'status' }: DataStateProps) {
  return (
    <div className={`admin-data-state admin-data-state-${role}`} role={role}>
      <span>{message}</span>
      {retry && <button type="button" onClick={retry}>Retry</button>}
    </div>
  )
}

function formatCount(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

function formatPercent(value: number | null): string {
  return value === null ? 'Insufficient data' : `${value.toFixed(1)}%`
}

function formatDuration(seconds: number | null): string {
  if (seconds === null) return 'Insufficient data'
  if (seconds < 60) return `${Math.round(seconds)} sec`
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} hr`
  return `${(seconds / 86400).toFixed(1)} days`
}

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(date)
}

function formatDateTime(value: string): string {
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

function RatioValue({ metric }: { metric: RatioMetric }) {
  return (
    <span className="admin-ratio-value">
      <strong>{formatPercent(metric.percent)}</strong>
      <span>{formatCount(metric.numerator)} / {formatCount(metric.denominator)}</span>
    </span>
  )
}

function RetentionValue({ metric }: { metric: RetentionMetric }) {
  if (metric.status === 'insufficient_data' || metric.retention_percent === null) {
    return <strong>Insufficient data</strong>
  }

  return (
    <span className="admin-ratio-value">
      <strong>{formatPercent(metric.retention_percent)}</strong>
      <span>{formatCount(metric.retained_users)} / {formatCount(metric.cohort_size)}</span>
    </span>
  )
}

function MetricItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="admin-product-metric">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

type ProductAnalyticsPanelProps = {
  data: AdminProductAnalytics | null
  loading: boolean
  error: string | null
  retry: () => void
}

export function ProductAnalyticsPanel({ data, loading, error, retry }: ProductAnalyticsPanelProps) {
  if (error) return <DataState message={error} retry={retry} role="alert" />
  if (loading) return <DataState message="Loading product analytics..." />
  if (!data) return <DataState message="Product analytics returned no data." />

  const overview = data.overview
  const adoption = data.feature_adoption

  return (
    <div className="admin-product-analytics">
      <div className="admin-product-summary">
        <dl className="admin-product-metrics" aria-label="Product analytics overview">
          <MetricItem label="Activation rate"><RatioValue metric={overview.activation_rate} /></MetricItem>
          <MetricItem label="Average time to activation"><strong>{formatDuration(overview.average_time_to_activation_seconds)}</strong></MetricItem>
          <MetricItem label="Median time to activation"><strong>{formatDuration(overview.median_time_to_activation_seconds)}</strong></MetricItem>
          <MetricItem label="D1 retention"><RetentionValue metric={overview.d1_retention} /></MetricItem>
          <MetricItem label="D7 retention"><RetentionValue metric={overview.d7_retention} /></MetricItem>
          <MetricItem label="Free to Pro"><RatioValue metric={overview.free_to_pro_conversion} /></MetricItem>
          <MetricItem label="Pricing to checkout"><RatioValue metric={overview.pricing_to_checkout} /></MetricItem>
          <MetricItem label="Checkout to payment"><RatioValue metric={overview.checkout_to_payment} /></MetricItem>
          <MetricItem label="Active Pro users"><strong>{formatCount(overview.active_pro_users)}</strong></MetricItem>
          <MetricItem label="Renewing users"><strong>{formatCount(overview.renewing_users)}</strong></MetricItem>
        </dl>
        <p className="admin-product-tracking-note">
          {data.tracking_started_at
            ? `Tracking since ${formatDateTime(data.tracking_started_at)}`
            : 'Tracking start time unavailable'}
        </p>
      </div>

      <section className="admin-product-section" aria-labelledby="admin-funnel-heading">
        <div className="admin-section-head">
          <div>
            <h3 id="admin-funnel-heading">Activation funnel</h3>
            <p>Stage volume, conversion from the previous stage, and dropoff.</p>
          </div>
        </div>
        {data.funnel.length === 0 ? (
          <DataState message="No funnel stages have been recorded." />
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table admin-funnel-table">
              <thead><tr><th>Stage</th><th>Count</th><th>Previous stage</th><th>Conversion</th><th>Dropoff</th></tr></thead>
              <tbody>{data.funnel.map((stage) => (
                <tr key={stage.stage}>
                  <th scope="row">{stage.stage.replaceAll('_', ' ')}</th>
                  <td data-label="Count">{formatCount(stage.count)}</td>
                  <td data-label="Previous stage">{stage.previous_stage_count === null ? 'First stage' : formatCount(stage.previous_stage_count)}</td>
                  <td data-label="Conversion">{stage.conversion_percent === null ? 'Insufficient data' : `${stage.conversion_percent.toFixed(1)}%`}</td>
                  <td data-label="Dropoff">{stage.dropoff_percent === null ? 'Insufficient data' : `${stage.dropoff_percent.toFixed(1)}%`}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-product-section" aria-labelledby="admin-retention-heading">
        <div className="admin-section-head">
          <div>
            <h3 id="admin-retention-heading">Retention cohorts</h3>
            <p>Users retained after 1, 7, and 30 days.</p>
          </div>
          <dl className="admin-retention-totals" aria-label="Overall retention">
            <div><dt>D1</dt><dd><RetentionValue metric={data.retention.d1} /></dd></div>
            <div><dt>D7</dt><dd><RetentionValue metric={data.retention.d7} /></dd></div>
            <div><dt>D30</dt><dd><RetentionValue metric={data.retention.d30} /></dd></div>
          </dl>
        </div>
        {data.retention.cohorts.length === 0 ? (
          <DataState message="No retention cohorts are available yet." />
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table admin-retention-table">
              <thead><tr><th>Cohort</th><th>Users</th><th>D1</th><th>D7</th><th>D30</th></tr></thead>
              <tbody>{data.retention.cohorts.map((cohort) => (
                <tr key={cohort.cohort_date}>
                  <th scope="row">{formatDate(cohort.cohort_date)}</th>
                  <td data-label="Users">{formatCount(cohort.users)}</td>
                  {(['d1', 'd7', 'd30'] as const).map((period) => {
                    const metric = cohort[period]
                    return (
                      <td key={period} data-label={period.toUpperCase()}>
                        {metric?.retention_percent === null || !metric
                          ? 'Insufficient data'
                          : `${formatCount(metric.retained_users)} / ${formatCount(cohort.users)} (${metric.retention_percent.toFixed(1)}%)`}
                      </td>
                    )
                  })}
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-product-section" aria-labelledby="admin-adoption-heading">
        <div className="admin-section-head">
          <div>
            <h3 id="admin-adoption-heading">Feature adoption</h3>
            <p>Usage among active and eligible users in the last 30 days.</p>
          </div>
        </div>
        <dl className="admin-adoption-list">
          <MetricItem label="Active users, 30 days"><strong>{formatCount(adoption.active_users_30d)}</strong></MetricItem>
          <MetricItem label="HTTP monitors per active user"><strong>{adoption.average_http_monitors_per_active_user === null ? 'Insufficient data' : adoption.average_http_monitors_per_active_user.toFixed(1)}</strong></MetricItem>
          <MetricItem label="Users with HTTP monitor"><RatioValue metric={adoption.users_with_http_monitor} /></MetricItem>
          <MetricItem label="Users with heartbeat"><RatioValue metric={adoption.users_with_heartbeat} /></MetricItem>
          <MetricItem label="Users with status page"><RatioValue metric={adoption.users_with_status_page} /></MetricItem>
          <MetricItem label="Pro users with SSL"><RatioValue metric={adoption.pro_users_with_ssl} /></MetricItem>
          <MetricItem label="Pro users with email alerts"><RatioValue metric={adoption.pro_users_with_email_alerts} /></MetricItem>
          <MetricItem label="Billing users"><strong>{formatCount(adoption.billing_users)}</strong></MetricItem>
          <MetricItem label="Incident viewers"><strong>{formatCount(adoption.incident_viewers)}</strong></MetricItem>
        </dl>
      </section>
    </div>
  )
}

type SoftLaunchPanelProps = {
  data: AdminSoftLaunch | null
  loading: boolean
  error: string | null
  lastCheckedAt: Date | null
  retry: () => void
}

export function SoftLaunchPanel({ data, loading, error, lastCheckedAt, retry }: SoftLaunchPanelProps) {
  return (
    <section className="admin-soft-launch" aria-labelledby="admin-soft-launch-heading" aria-live="polite">
      <div className="admin-block-title">
        <div>
          <span className="eyebrow">30 SECOND HEALTH CHECK</span>
          <h2 id="admin-soft-launch-heading">Soft launch</h2>
        </div>
        <button type="button" className="secondary-button" onClick={retry} disabled={loading}>
          {loading ? 'Checking...' : 'Check now'}
        </button>
      </div>
      {error ? (
        <DataState message={error} retry={retry} role="alert" />
      ) : loading && !data ? (
        <DataState message="Checking soft-launch health..." />
      ) : !data ? (
        <DataState message="Soft-launch health returned no data." />
      ) : (
        <>
          <dl className="admin-health-metrics">
            <MetricItem label="Beta users"><strong>{formatCount(data.beta_users)}</strong></MetricItem>
            <MetricItem label="Activated beta users"><strong>{formatCount(data.activated_beta_users)}</strong></MetricItem>
            <MetricItem label="Paying beta users"><strong>{formatCount(data.paying_beta_users)}</strong></MetricItem>
            <MetricItem label="Beta conversion"><RatioValue metric={data.beta_conversion} /></MetricItem>
            <MetricItem label="Feedback"><strong>{formatCount(data.feedback_count)}</strong><span>{formatCount(data.open_feedback_items)} open</span></MetricItem>
            <MetricItem label="Critical errors, 24 hours"><strong>{data.critical_errors_last_24h === null ? 'Unavailable' : formatCount(data.critical_errors_last_24h)}</strong></MetricItem>
            <MetricItem label="Payment failures, 24 hours"><strong>{formatCount(data.payment_failures_last_24h)}</strong></MetricItem>
          </dl>
          <p className="admin-health-status">
            Error reporting: {data.critical_errors_status || 'Unavailable'}
            {lastCheckedAt && <span>Checked {lastCheckedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>}
          </p>
        </>
      )}
    </section>
  )
}

type FeedbackPanelProps = {
  items: AdminFeedbackItem[]
  count: number
  loading: boolean
  error: string | null
  retry: () => void
}

export function FeedbackPanel({ items, count, loading, error, retry }: FeedbackPanelProps) {
  return (
    <section className="admin-data-block admin-feedback" aria-labelledby="admin-feedback-heading">
      <div className="admin-block-title">
        <div>
          <span className="eyebrow">LATEST SUBMISSIONS</span>
          <h2 id="admin-feedback-heading">Recent feedback</h2>
        </div>
        <span>{formatCount(count)} records</span>
      </div>
      {error ? (
        <DataState message={error} retry={retry} role="alert" />
      ) : loading ? (
        <DataState message="Loading recent feedback..." />
      ) : items.length === 0 ? (
        <DataState message="No feedback has been submitted yet." />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table admin-feedback-table">
            <thead><tr><th>Submitted</th><th>User</th><th>Category</th><th>Feedback</th><th>Rating</th><th>Page</th><th>Status</th></tr></thead>
            <tbody>{items.map((item) => (
              <tr key={item.id}>
                <td data-label="Submitted">{formatDateTime(item.created_at)}</td>
                <td data-label="User">{item.user_email || `User ${item.user_id}`}</td>
                <td data-label="Category">{item.category.replaceAll('_', ' ')}</td>
                <td data-label="Feedback" className="admin-feedback-message">{item.message}</td>
                <td data-label="Rating">{item.rating === null ? 'Not rated' : `${item.rating} / 5`}</td>
                <td data-label="Page"><code>{item.page_path || 'Not provided'}</code></td>
                <td data-label="Status"><span className="admin-status">{item.status || 'Unknown'}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>
  )
}
