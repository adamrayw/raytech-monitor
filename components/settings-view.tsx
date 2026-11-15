'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Info,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
  Sliders,
  XCircle,
} from 'lucide-react'
import {
  getEmailHistory,
  getNotificationPreferences,
  getSubscription,
  sendTestEmail,
  updateNotificationPreferences,
  type EmailDeliveryItem,
  type NotificationPreferences,
  type SubscriptionResponse,
  type User,
} from '@/lib/api'
import { formatAbsoluteTime, formatRelativeTime } from '@/lib/format'

interface SettingsViewProps {
  user: User
  onShowToast: (message: string) => void
}

export default function SettingsView({ user, onShowToast }: SettingsViewProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [prefs, setPrefs] = useState<NotificationPreferences | null>(null)
  const [subscription, setSubscription] = useState<SubscriptionResponse | null>(null)

  // Test email state
  const [sendingTest, setSendingTest] = useState(false)
  const [testResult, setTestResult] = useState<string | null>(null)
  const [testError, setTestError] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)

  // Delivery history state
  const [history, setHistory] = useState<EmailDeliveryItem[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const loadPreferences = useCallback(async () => {
    try {
      setError(null)
      const data = await getNotificationPreferences()
      setPrefs(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load notification preferences.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true)
    try {
      const res = await getEmailHistory(20)
      setHistory(res.items)
    } catch {
      // Non-blocking history loading
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPreferences()
    loadHistory()
    getSubscription().then(setSubscription).catch(() => {})
  }, [loadPreferences, loadHistory])

  // Cooldown countdown
  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setInterval(() => {
      setCooldown((c) => (c <= 1 ? 0 : c - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleToggle = async (key: keyof NotificationPreferences) => {
    if (!prefs) return

    const newValue = !prefs[key]
    const updated = { ...prefs, [key]: newValue }
    setPrefs(updated)
    setSaving(true)

    try {
      const res = await updateNotificationPreferences({ [key]: newValue })
      setPrefs(res)
      onShowToast('Preferences updated')
    } catch (err) {
      // Revert optimistic update
      setPrefs(prefs)
      const msg =
        err instanceof Error ? err.message : 'Failed to update preference.'
      onShowToast(`Error: ${msg}`)
    } finally {
      setSaving(false)
    }
  }

  const handleSendTest = async () => {
    if (sendingTest || cooldown > 0) return
    setSendingTest(true)
    setTestResult(null)
    setTestError(null)

    try {
      const res = await sendTestEmail()
      setTestResult(res.message)
      setCooldown(30)
      onShowToast('Test email queued')
      // Refresh history after a short delay so the outbox record appears
      setTimeout(() => {
        loadHistory()
      }, 1500)
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to send test email.'
      setTestError(msg)
    } finally {
      setSendingTest(false)
    }
  }

  if (loading) {
    return (
      <div className="settings-container">
        <div className="settings-card">
          <div className="skeleton-line" style={{ width: '40%', height: 20 }} />
          <div
            className="skeleton-line"
            style={{ width: '70%', height: 14, marginTop: 12 }}
          />
          <div
            className="skeleton"
            style={{ height: 120, marginTop: 24, borderRadius: 'var(--radius)' }}
          />
        </div>
      </div>
    )
  }

  if (error || !prefs) {
    return (
      <div className="settings-container">
        <div className="error-banner">
          <AlertTriangle size={16} />
          <span>{error || 'Unable to load settings.'}</span>
          <button type="button" onClick={loadPreferences}>
            Retry
          </button>
        </div>
      </div>
    )
  }

  const isPro = subscription?.plan === 'pro' || subscription?.legacy_override === true
  const emailEntitled = subscription?.entitlements?.email_alerts ?? isPro
  const httpEmailEntitled =
    subscription?.entitlements?.http_incident_email_alerts ?? true
  const isMasterEnabled = prefs.email_enabled

  return (
    <div className="settings-container">
      {/* Settings Subnav Tabs */}
      <div className="settings-subnav">
        <button type="button" className="settings-subnav-btn active">
          <Sliders size={13} />
          Notifications
        </button>
        <button
          type="button"
          className="settings-subnav-btn"
          onClick={() => router.push('/settings/billing')}
        >
          <CreditCard size={13} />
          Billing &amp; Plan
        </button>
      </div>

      {/* Email entitlement notice */}
      {!emailEntitled && (
        <div
          style={{
            background: 'rgba(103, 232, 249, 0.04)',
            border: '1px solid rgba(103, 232, 249, 0.2)',
            borderRadius: 'var(--radius)',
            padding: '14px 18px',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div>
            <strong style={{ color: 'var(--cyan)', display: 'block', fontSize: 13, marginBottom: 3 }}>
              HTTP incident email is included on Free
            </strong>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
              Free accounts can receive email when an HTTP monitor goes down and recovers. Pro adds Heartbeat and SSL email alerts plus test-email verification.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push('/settings/billing')}
            className="primary-button"
            style={{
              flexShrink: 0,
              fontSize: 12,
              padding: '8px 14px',
              whiteSpace: 'nowrap',
            }}
          >
            View Plans
          </button>
        </div>
      )}

      {/* Test Mode Banner */}
      {prefs.test_mode && (
        <div className="settings-test-banner">
          <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>TEST MODE ACTIVE (EMAIL_TEST_MODE=true)</strong>
            <p style={{ margin: '4px 0 0', opacity: 0.9 }}>
              The sender domain is in testing mode. Transactional emails are
              strictly routed to the authorized test recipient:{' '}
              <strong style={{ color: '#fff' }}>
                {prefs.test_recipient || 'authorized-test-email@example.com'}
              </strong>
              . Production recipients will not receive messages until test mode
              is disabled.
            </p>
          </div>
        </div>
      )}

      {/* Main Notification Settings Card */}
      <section className="settings-card">
        <div className="settings-card-header">
          <div>
            <span className="eyebrow" style={{ color: 'var(--cyan)' }}>
              NOTIFICATIONS
            </span>
            <h2>Email Alerts</h2>
            <p>
              Send transactional incident and monitoring alerts to your
              verified account email.
            </p>
          </div>
          {saving && (
            <span
              style={{
                fontSize: 11,
                color: 'var(--cyan)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <RefreshCw size={12} className="spin" />
              Saving...
            </span>
          )}
        </div>

        {/* Verified Recipient Information */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '12px 16px',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Mail size={16} style={{ color: 'var(--muted)' }} />
            <div>
              <span style={{ color: 'var(--muted)', display: 'block', fontSize: 10 }}>
                VERIFIED ACCOUNT RECIPIENT
              </span>
              <strong style={{ color: 'var(--text)' }}>
                {prefs.account_email || user.email}
              </strong>
            </div>
          </div>
          <span
            className="status-badge status-operational"
            style={{ fontSize: 10, padding: '3px 8px' }}
          >
            Google OAuth Verified
          </span>
        </div>

        {/* Master Toggle */}
        <div
          className="settings-item-card"
          style={{
            borderColor: isMasterEnabled
              ? 'rgba(103, 232, 249, 0.3)'
              : 'rgba(255, 255, 255, 0.06)',
            background: isMasterEnabled
              ? 'rgba(103, 232, 249, 0.03)'
              : 'rgba(255, 255, 255, 0.01)',
          }}
        >
          <div className="ssl-toggle-label">
            <strong style={{ fontSize: 14 }}>Enable email alerts</strong>
            <small>
              Master switch for email alerts included in your plan. When disabled,
              no monitoring emails will be sent. In-app notifications remain active.
            </small>
          </div>
          <label className="ssl-switch" aria-label="Toggle master email alerts">
            <input
              type="checkbox"
              checked={isMasterEnabled && httpEmailEntitled}
              disabled={!httpEmailEntitled || saving}
              onChange={() => handleToggle('email_enabled')}
            />
            <span className="ssl-slider" />
          </label>
        </div>

        {/* Event Preferences Group */}
        <div
          style={{
            opacity: isMasterEnabled ? 1 : 0.45,
            pointerEvents: isMasterEnabled ? 'auto' : 'none',
            transition: 'opacity 0.2s ease',
          }}
        >
          {/* 1. HTTP Monitoring */}
          <div className="settings-group">
            <div className="settings-group-title">HTTP Availability Monitoring</div>
            <div className="settings-grid">
              <div className="settings-item-card">
                <div className="ssl-toggle-label">
                  <strong>Down</strong>
                  <small>When an HTTP monitor goes offline</small>
                </div>
                <label className="ssl-switch" aria-label="Toggle HTTP Down alerts">
                  <input
                    type="checkbox"
                    checked={prefs.http_down_enabled}
                    disabled={saving}
                    onChange={() => handleToggle('http_down_enabled')}
                  />
                  <span className="ssl-slider" />
                </label>
              </div>

              <div className="settings-item-card">
                <div className="ssl-toggle-label">
                  <strong>Recovered</strong>
                  <small>When service returns online</small>
                </div>
                <label className="ssl-switch" aria-label="Toggle HTTP Recovered alerts">
                  <input
                    type="checkbox"
                    checked={prefs.http_recovered_enabled}
                    disabled={saving}
                    onChange={() => handleToggle('http_recovered_enabled')}
                  />
                  <span className="ssl-slider" />
                </label>
              </div>
            </div>
          </div>

          {/* 2. Heartbeat Monitoring */}
          <div className="settings-group">
            <div className="settings-group-title">Heartbeat Monitoring</div>
            <div className="settings-grid">
              <div className="settings-item-card">
                <div className="ssl-toggle-label">
                  <strong>Missed</strong>
                  <small>When a scheduled heartbeat is overdue</small>
                </div>
                <label className="ssl-switch" aria-label="Toggle Heartbeat Missed alerts">
                  <input
                    type="checkbox"
                    checked={prefs.heartbeat_missed_enabled && emailEntitled}
                    disabled={!emailEntitled || saving}
                    onChange={() => handleToggle('heartbeat_missed_enabled')}
                  />
                  <span className="ssl-slider" />
                </label>
              </div>

              <div className="settings-item-card">
                <div className="ssl-toggle-label">
                  <strong>Recovered</strong>
                  <small>When healthy pings resume</small>
                </div>
                <label className="ssl-switch" aria-label="Toggle Heartbeat Recovered alerts">
                  <input
                    type="checkbox"
                    checked={prefs.heartbeat_recovered_enabled && emailEntitled}
                    disabled={!emailEntitled || saving}
                    onChange={() => handleToggle('heartbeat_recovered_enabled')}
                  />
                  <span className="ssl-slider" />
                </label>
              </div>
            </div>
          </div>

          {/* 3. SSL Certificate Monitoring */}
          <div className="settings-group">
            <div className="settings-group-title">SSL Certificate Monitoring</div>
            <div className="settings-grid">
              <div className="settings-item-card">
                <div className="ssl-toggle-label">
                  <strong>Expiring</strong>
                  <small>Milestone warnings (30d, 14d, 7d, 3d, 1d)</small>
                </div>
                <label className="ssl-switch" aria-label="Toggle SSL Expiring alerts">
                  <input
                    type="checkbox"
                    checked={prefs.ssl_expiring_enabled && emailEntitled}
                    disabled={!emailEntitled || saving}
                    onChange={() => handleToggle('ssl_expiring_enabled')}
                  />
                  <span className="ssl-slider" />
                </label>
              </div>

              <div className="settings-item-card">
                <div className="ssl-toggle-label">
                  <strong>Expired</strong>
                  <small>When a certificate has expired</small>
                </div>
                <label className="ssl-switch" aria-label="Toggle SSL Expired alerts">
                  <input
                    type="checkbox"
                    checked={prefs.ssl_expired_enabled && emailEntitled}
                    disabled={!emailEntitled || saving}
                    onChange={() => handleToggle('ssl_expired_enabled')}
                  />
                  <span className="ssl-slider" />
                </label>
              </div>

              <div className="settings-item-card">
                <div className="ssl-toggle-label">
                  <strong>Invalid</strong>
                  <small>Hostname mismatch or chain errors</small>
                </div>
                <label className="ssl-switch" aria-label="Toggle SSL Invalid alerts">
                  <input
                    type="checkbox"
                    checked={prefs.ssl_invalid_enabled && emailEntitled}
                    disabled={!emailEntitled || saving}
                    onChange={() => handleToggle('ssl_invalid_enabled')}
                  />
                  <span className="ssl-slider" />
                </label>
              </div>

              <div className="settings-item-card">
                <div className="ssl-toggle-label">
                  <strong>Renewed</strong>
                  <small>When a valid renewed cert is detected</small>
                </div>
                <label className="ssl-switch" aria-label="Toggle SSL Renewed alerts">
                  <input
                    type="checkbox"
                    checked={prefs.ssl_recovered_enabled && emailEntitled}
                    disabled={!emailEntitled || saving}
                    onChange={() => handleToggle('ssl_recovered_enabled')}
                  />
                  <span className="ssl-slider" />
                </label>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Test Email Section */}
      <section className="settings-card">
        <div className="settings-card-header">
          <div>
            <span className="eyebrow" style={{ color: 'var(--cyan)' }}>
              VERIFICATION
            </span>
            <h2>Send Test Email</h2>
            <p>
              Trigger a test notification through Resend to verify your deliverability setup.
            </p>
          </div>
          <button
            type="button"
            className="primary-button"
            style={{ minWidth: 140 }}
            onClick={handleSendTest}
            disabled={sendingTest || cooldown > 0 || !emailEntitled}
            title={!emailEntitled ? 'Pro plan required to send alert emails' : undefined}
          >
            {sendingTest ? (
              <>
                <RefreshCw size={14} className="spin" />
                Sending...
              </>
            ) : cooldown > 0 ? (
              <>
                <Clock size={14} />
                Wait {cooldown}s
              </>
            ) : (
              <>
                <Send size={14} />
                Send Test Email
              </>
            )}
          </button>
        </div>

        {testResult && (
          <div
            style={{
              background: 'rgba(34, 197, 94, 0.08)',
              border: '1px solid rgba(34, 197, 94, 0.25)',
              borderRadius: 'var(--radius)',
              padding: '12px 16px',
              fontSize: 12,
              color: '#86efac',
              display: 'flex',
              alignItems: 'center',
              gap: 9,
            }}
          >
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>{testResult}</span>
          </div>
        )}

        {testError && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: 'var(--radius)',
              padding: '12px 16px',
              fontSize: 12,
              color: '#fca5a5',
              display: 'flex',
              alignItems: 'center',
              gap: 9,
            }}
          >
            <XCircle size={16} style={{ flexShrink: 0 }} />
            <span>{testError}</span>
          </div>
        )}
      </section>

      {/* Email Delivery History Section */}
      <section className="settings-card">
        <div className="settings-card-header">
          <div>
            <span className="eyebrow" style={{ color: 'var(--cyan)' }}>
              DIAGNOSTICS
            </span>
            <h2>Email Delivery History</h2>
            <p>
              Recent transactional alert deliveries sent for your account. Status indicates Resend provider acceptance.
            </p>
          </div>
          <button
            type="button"
            className="icon-button"
            title="Refresh history"
            onClick={loadHistory}
            disabled={historyLoading}
          >
            <RefreshCw size={14} className={historyLoading ? 'spin' : ''} />
          </button>
        </div>

        {historyLoading && history.length === 0 ? (
          <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
            Loading delivery history...
          </div>
        ) : history.length === 0 ? (
          <div style={{ padding: '28px 0', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
            No email deliveries recorded yet. Trigger a test email or wait for a monitoring event.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="hb-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Subject</th>
                  <th>Recipient</th>
                  <th>Status</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => {
                  const statusClass =
                    item.status === 'sent'
                      ? 'status-badge-operational'
                      : item.status === 'failed'
                        ? 'status-badge-down'
                        : item.status === 'retry'
                          ? 'status-badge-retry'
                          : item.status === 'skipped'
                            ? 'status-badge-skipped'
                            : 'status-badge-pending'

                  return (
                    <tr key={item.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            fontFamily: 'monospace',
                            fontSize: 11,
                            color: 'var(--cyan)',
                          }}
                        >
                          {item.event_type}
                        </span>
                      </td>
                      <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <strong>{item.subject}</strong>
                        {item.last_error_message && (
                          <div style={{ fontSize: 11, color: '#fca5a5', marginTop: 2 }}>
                            {item.last_error_message}
                          </div>
                        )}
                      </td>
                      <td style={{ color: 'var(--muted)', fontSize: 11 }}>
                        {item.recipient_email}
                      </td>
                      <td>
                        <span
                          className={`status-badge ${statusClass}`}
                          style={{ fontSize: 10, padding: '2px 8px', textTransform: 'uppercase' }}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td style={{ color: 'var(--muted)', fontSize: 11, whiteSpace: 'nowrap' }}>
                        {formatRelativeTime(item.created_at)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
