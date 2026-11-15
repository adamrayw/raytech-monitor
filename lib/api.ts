export type MonitorType = 'http' | 'heartbeat'

export type MonitorStatus =
  | 'unknown'
  | 'operational'
  | 'degraded'
  | 'down'
  | 'paused'
  | 'pending'
  | 'healthy'
  | 'missed'

export type SSLStatus =
  | 'unknown'
  | 'valid'
  | 'expiring_soon'
  | 'expired'
  | 'invalid'
  | 'check_failed'
  | 'paused'

export interface User {
  id?: string
  name?: string
  email?: string
  picture?: string
  is_admin?: boolean
}

export interface Monitor {
  id: string | number
  type?: MonitorType
  name: string
  description?: string | null
  url?: string | null
  interval_seconds: number
  timeout_seconds: number
  expected_status_min: number
  expected_status_max: number
  degraded_threshold_ms: number
  status: MonitorStatus
  is_active: boolean
  consecutive_failures?: number
  consecutive_successes?: number
  last_response_ms: number | null
  last_http_status: number | null
  last_checked_at: string | null
  last_success_at: string | null
  last_failure_at: string | null
  next_check_at: string | null
  ssl_monitoring_enabled?: boolean
  ssl_warning_days?: number
  ssl_status?: SSLStatus
  ssl_expires_at?: string | null
  ssl_days_remaining?: number | null
  ssl_issuer?: string | null
  ssl_subject?: string | null
  ssl_valid_from?: string | null
  ssl_serial_number?: string | null
  ssl_fingerprint_sha256?: string | null
  ssl_last_checked_at?: string | null
  ssl_last_successful_check_at?: string | null
  ssl_error_type?: string | null
  ssl_error_message?: string | null
  expected_interval_seconds?: number | null
  grace_period_seconds?: number | null
  last_heartbeat_at?: string | null
  next_expected_at?: string | null
  deadline_at?: string | null
  heartbeat_token?: string | null
  is_restricted_by_plan?: boolean
  created_at?: string
  updated_at?: string
}

export interface Incident {
  id: string | number
  monitor_id: string | number
  monitor_name: string
  monitor_url: string
  status: 'open' | 'resolved' | string
  cause: string
  start_http_status: number | null
  last_http_status: number | null
  started_at: string
  resolved_at: string | null
  duration_seconds: number | null
  created_at?: string
  updated_at?: string
}

export interface NotificationItem {
  id: string | number
  monitor_id?: string | number | null
  event_type: string
  title: string
  message: string
  is_read: boolean
  created_at: string
}

export interface CreateMonitorPayload {
  name: string
  description?: string | null
  type?: MonitorType
  url?: string
  interval_seconds?: number
  timeout_seconds?: number
  expected_status_min?: number
  expected_status_max?: number
  degraded_threshold_ms?: number
  ssl_monitoring_enabled?: boolean
  ssl_warning_days?: number
  expected_interval_seconds?: number
  grace_period_seconds?: number
}

export interface UpdateMonitorPayload {
  name?: string
  description?: string | null
  url?: string
  interval_seconds?: number
  timeout_seconds?: number
  expected_status_min?: number
  expected_status_max?: number
  degraded_threshold_ms?: number
  is_active?: boolean
  ssl_monitoring_enabled?: boolean
  ssl_warning_days?: number
  expected_interval_seconds?: number
  grace_period_seconds?: number
}

export interface SSLDetails {
  monitor_id: number | string
  enabled: boolean
  status: SSLStatus
  hostname: string
  port: number
  issuer: string | null
  subject: string | null
  valid_from: string | null
  expires_at: string | null
  days_remaining: number | null
  last_checked_at: string | null
  last_successful_check_at: string | null
  error_type: string | null
  error_message: string | null
  fingerprint_sha256?: string | null
  serial_number?: string | null
}

export interface SSLCheckItem {
  id: number | string
  checked_at: string
  status: string
  issuer: string | null
  subject: string | null
  valid_from: string | null
  expires_at: string | null
  fingerprint_sha256?: string | null
  serial_number?: string | null
  error_type: string | null
  error_message: string | null
}

export interface SSLCheckHistoryResponse {
  items: SSLCheckItem[]
  count: number
}

export interface MonitorListResponse {
  items: Monitor[]
  count: number
}

export interface IncidentListResponse {
  items: Incident[]
  count?: number
}

export interface NotificationListResponse {
  items: NotificationItem[]
  unread_count: number
}

export type MetricRange = '24h' | '7d'

export interface MonitorMetricPoint {
  timestamp: string
  avg_response_ms: number | null
  success_rate_percent: number | null
  checks: number
}

export interface MonitorMetrics {
  monitor_id: string | number
  range: MetricRange
  from: string
  to: string
  total_checks: number
  successful_checks: number
  failed_checks: number
  uptime_percent: number | null
  avg_response_ms: number | null
  p95_response_ms: number | null
  min_response_ms: number | null
  max_response_ms: number | null
  points: MonitorMetricPoint[]
}

export interface MonitorCheck {
  id: string | number
  checked_at: string
  success: boolean
  http_status: number | null
  response_ms: number | null
  error_type: string | null
  error_message: string | null
}

export interface MonitorCheckListResponse {
  items: MonitorCheck[]
  count: number
}

const rawBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL

if (!rawBaseUrl && process.env.NODE_ENV === 'development') {
  console.warn(
    'Warning: NEXT_PUBLIC_API_BASE_URL is not set. Defaulting to https://api.monitor.raytech.cloud',
  )
}

export const API_BASE_URL = (
  rawBaseUrl || 'https://api.monitor.raytech.cloud'
).replace(/\/+$/, '')

export function getApiBaseUrl(): string {
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1')
  ) {
    return '/api/proxy'
  }
  return API_BASE_URL
}

export const apiBaseUrl = API_BASE_URL

export class ApiError extends Error {
  status: number
  data?: unknown

  constructor(message: string, status = 0, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const base = getApiBaseUrl()
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  const url = path.startsWith('http') ? path : `${base}${cleanPath}`

  let response: Response
  try {
    response = await fetch(url, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Network connection failed'
    throw new ApiError(message, 0)
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    let data: unknown
    try {
      data = await response.json()
      if (typeof data === 'object' && data !== null) {
        const body = data as {
          detail?: string | { msg?: string }[] | { message?: string; code?: string }
          message?: string
        }
        if (typeof body.detail === 'string') {
          message = body.detail
        } else if (
          typeof body.detail === 'object' &&
          body.detail !== null &&
          'message' in body.detail &&
          typeof (body.detail as Record<string, unknown>).message === 'string'
        ) {
          message = (body.detail as Record<string, unknown>).message as string
        } else if (Array.isArray(body.detail) && body.detail[0]?.msg) {
          message = body.detail[0].msg
        } else if (typeof body.message === 'string') {
          message = body.message
        }
      }
    } catch {
      // Body is not json
    }
    throw new ApiError(message, response.status, data)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json()
}

// ----------------------------------------------------
// Core API Wrappers
// ----------------------------------------------------

export async function getMe(): Promise<User> {
  const data = await apiFetch<{ user?: User } | User>('/auth/me')
  if ('user' in data && data.user) {
    return data.user
  }
  return data as User
}

export async function logout(): Promise<void> {
  await apiFetch<void>('/auth/logout', { method: 'POST' }).catch(() => undefined)
}

export async function getMonitors(): Promise<MonitorListResponse> {
  const res = await apiFetch<MonitorListResponse | Monitor[]>('/monitors')
  if (Array.isArray(res)) {
    return { items: res, count: res.length }
  }
  return {
    items: res.items || [],
    count: typeof res.count === 'number' ? res.count : (res.items || []).length,
  }
}

export async function getMonitor(id: string | number): Promise<Monitor> {
  return apiFetch<Monitor>(`/monitors/${id}`)
}

export async function createMonitor(
  payload: CreateMonitorPayload,
): Promise<Monitor> {
  return apiFetch<Monitor>('/monitors', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateMonitor(
  id: string | number,
  payload: UpdateMonitorPayload,
): Promise<Monitor> {
  return apiFetch<Monitor>(`/monitors/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function deleteMonitor(id: string | number): Promise<void> {
  return apiFetch<void>(`/monitors/${id}`, {
    method: 'DELETE',
  })
}

export async function getMonitorMetrics(
  monitorId: string | number,
  range: MetricRange = '24h',
): Promise<MonitorMetrics> {
  return apiFetch<MonitorMetrics>(`/monitors/${monitorId}/metrics?range=${range}`)
}

export async function getMonitorChecks(
  monitorId: string | number,
  limit = 30,
): Promise<MonitorCheckListResponse> {
  const res = await apiFetch<MonitorCheckListResponse | MonitorCheck[]>(
    `/monitors/${monitorId}/checks?limit=${limit}`,
  )
  if (Array.isArray(res)) {
    return { items: res, count: res.length }
  }
  return {
    items: res.items || [],
    count: typeof res.count === 'number' ? res.count : (res.items || []).length,
  }
}

export async function getIncidents(
  limitOrOptions?: number | { monitorId?: string | number; limit?: number },
): Promise<IncidentListResponse> {
  let limit = 50
  let monitorId: string | number | undefined = undefined

  if (typeof limitOrOptions === 'number') {
    limit = limitOrOptions
  } else if (limitOrOptions && typeof limitOrOptions === 'object') {
    if (typeof limitOrOptions.limit === 'number') limit = limitOrOptions.limit
    if (limitOrOptions.monitorId !== undefined) monitorId = limitOrOptions.monitorId
  }

  const query = new URLSearchParams()
  query.set('limit', String(limit))
  if (monitorId !== undefined) {
    query.set('monitor_id', String(monitorId))
  }

  const res = await apiFetch<IncidentListResponse | Incident[]>(
    `/incidents?${query.toString()}`,
  )
  if (Array.isArray(res)) {
    return { items: res, count: res.length }
  }
  return {
    items: res.items || [],
    count: typeof res.count === 'number' ? res.count : (res.items || []).length,
  }
}

export async function getIncident(id: string | number): Promise<Incident> {
  return apiFetch<Incident>(`/incidents/${id}`)
}

export async function getNotifications(
  limit = 30,
): Promise<NotificationListResponse> {
  const res = await apiFetch<NotificationListResponse | NotificationItem[]>(
    `/notifications?limit=${limit}`,
  )
  if (Array.isArray(res)) {
    return {
      items: res,
      unread_count: res.filter((n) => !n.is_read).length,
    }
  }
  return {
    items: res.items || [],
    unread_count:
      typeof res.unread_count === 'number'
        ? res.unread_count
        : (res.items || []).filter((n) => !n.is_read).length,
  }
}

export async function markNotificationRead(id: string | number): Promise<void> {
  return apiFetch<void>(`/notifications/${id}/read`, {
    method: 'POST',
  })
}

export async function markAllNotificationsRead(): Promise<void> {
  return apiFetch<void>('/notifications/read-all', {
    method: 'POST',
  })
}

export async function getMonitorSSL(id: string | number): Promise<SSLDetails> {
  return apiFetch<SSLDetails>(`/monitors/${id}/ssl`)
}

export async function getMonitorSSLHistory(
  id: string | number,
  limit = 30,
): Promise<SSLCheckHistoryResponse> {
  return apiFetch<SSLCheckHistoryResponse>(`/monitors/${id}/ssl/history?limit=${limit}`)
}

export interface HeartbeatEvent {
  id: number
  monitor_id: number
  received_at: string
  event_type: string
  ip_address?: string | null
}

export interface HeartbeatEventsResponse {
  items: HeartbeatEvent[]
  count: number
}

export interface HeartbeatRegenerateResponse {
  heartbeat_token: string
  message: string
}

export async function regenerateHeartbeatToken(
  id: string | number,
): Promise<HeartbeatRegenerateResponse> {
  return apiFetch<HeartbeatRegenerateResponse>(`/monitors/${id}/heartbeat/regenerate-token`, {
    method: 'POST',
  })
}

export async function getHeartbeatEvents(
  id: string | number,
  limit = 30,
): Promise<HeartbeatEventsResponse> {
  return apiFetch<HeartbeatEventsResponse>(`/monitors/${id}/heartbeat/events?limit=${limit}`)
}

export interface NotificationPreferences {
  email_enabled: boolean
  http_down_enabled: boolean
  http_recovered_enabled: boolean
  heartbeat_missed_enabled: boolean
  heartbeat_recovered_enabled: boolean
  ssl_expiring_enabled: boolean
  ssl_expired_enabled: boolean
  ssl_invalid_enabled: boolean
  ssl_recovered_enabled: boolean
  test_mode?: boolean
  test_recipient?: string | null
  account_email?: string | null
}

export type UpdateNotificationPreferencesPayload = Partial<
  Omit<NotificationPreferences, 'test_mode' | 'test_recipient' | 'account_email'>
>

export interface TestEmailResponse {
  status: string
  delivery_id: number
  recipient: string
  test_mode: boolean
  message: string
}

export interface EmailDeliveryItem {
  id: number
  event_type: string
  subject: string
  recipient_email: string
  status: 'pending' | 'processing' | 'sent' | 'retry' | 'failed' | 'skipped' | string
  attempt_count: number
  provider_message_id?: string | null
  last_error_message?: string | null
  created_at: string
  sent_at?: string | null
}

export interface EmailHistoryResponse {
  items: EmailDeliveryItem[]
  count: number
}

export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  return apiFetch<NotificationPreferences>('/settings/notifications')
}

export async function updateNotificationPreferences(
  payload: UpdateNotificationPreferencesPayload,
): Promise<NotificationPreferences> {
  return apiFetch<NotificationPreferences>('/settings/notifications', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function sendTestEmail(): Promise<TestEmailResponse> {
  return apiFetch<TestEmailResponse>('/settings/notifications/test-email', {
    method: 'POST',
  })
}

export async function getEmailHistory(limit = 20): Promise<EmailHistoryResponse> {
  return apiFetch<EmailHistoryResponse>(`/settings/notifications/email-history?limit=${limit}`)
}

// ----------------------------------------------------
// Public Status Page Types & APIs (v0.5)
// ----------------------------------------------------

export interface StatusPageMonitorItem {
  monitor_id: number
  display_name?: string | null
  display_order?: number
}

export interface StatusPageMonitor {
  id: number
  monitor_id: number
  monitor_name: string
  monitor_type: string
  display_name?: string | null
  display_order: number
  current_status: string
}

export interface StatusPage {
  id: number
  name: string
  slug: string
  description?: string | null
  accent_color: string
  logo_url?: string | null
  is_published: boolean
  show_incident_history: boolean
  monitor_count: number
  public_url: string
  created_at: string
  updated_at: string
  monitors?: StatusPageMonitor[]
}

export interface CreateStatusPagePayload {
  name: string
  slug: string
  description?: string | null
  accent_color?: string
  logo_url?: string | null
  is_published?: boolean
  show_incident_history?: boolean
  monitors?: StatusPageMonitorItem[]
}

export interface UpdateStatusPagePayload {
  name?: string
  slug?: string
  description?: string | null
  accent_color?: string
  logo_url?: string | null
  is_published?: boolean
  show_incident_history?: boolean
  monitors?: StatusPageMonitorItem[]
}

export interface PublicService {
  id: number
  name: string
  type: string
  status: 'operational' | 'degraded' | 'down' | 'maintenance' | 'unknown' | string
  display_order: number
  last_checked_at?: string | null
}

export interface PublicStatusPage {
  name: string
  slug: string
  description?: string | null
  accent_color: string
  logo_url?: string | null
  overall_status: 'operational' | 'degraded' | 'down' | 'maintenance' | 'unknown' | string
  overall_headline: string
  show_incident_history: boolean
  updated_at: string
  services: PublicService[]
}

export interface PublicIncident {
  id: number
  service_name: string
  status: string
  started_at: string
  resolved_at?: string | null
  duration_seconds?: number | null
  public_message: string
}

export interface PublicUptimeDay {
  date: string
  has_data: boolean
  uptime_percent?: number | null
  status: string
  total_checks: number
  successful_checks: number
}

export interface PublicServiceHistory {
  service_id: number
  service_name: string
  service_type: string
  uptime_30d_percent?: number | null
  days: PublicUptimeDay[]
  note?: string | null
}

export interface PublicHistoryResponse {
  services: PublicServiceHistory[]
  range: string
}

export async function getStatusPages(): Promise<{ items: StatusPage[]; count: number }> {
  return apiFetch<{ items: StatusPage[]; count: number }>('/status-pages')
}

export async function getStatusPage(id: number | string): Promise<StatusPage> {
  return apiFetch<StatusPage>(`/status-pages/${id}`)
}

export async function createStatusPage(payload: CreateStatusPagePayload): Promise<StatusPage> {
  return apiFetch<StatusPage>('/status-pages', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateStatusPage(
  id: number | string,
  payload: UpdateStatusPagePayload,
): Promise<StatusPage> {
  return apiFetch<StatusPage>(`/status-pages/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function deleteStatusPage(id: number | string): Promise<void> {
  return apiFetch<void>(`/status-pages/${id}`, {
    method: 'DELETE',
  })
}

export async function publishStatusPage(id: number | string): Promise<StatusPage> {
  return apiFetch<StatusPage>(`/status-pages/${id}/publish`, {
    method: 'POST',
  })
}

export async function unpublishStatusPage(id: number | string): Promise<StatusPage> {
  return apiFetch<StatusPage>(`/status-pages/${id}/unpublish`, {
    method: 'POST',
  })
}

export async function getPublicStatusPage(slug: string): Promise<PublicStatusPage> {
  return apiFetch<PublicStatusPage>(`/public/status/${slug}`)
}

export async function getPublicStatusHistory(slug: string): Promise<PublicHistoryResponse> {
  return apiFetch<PublicHistoryResponse>(`/public/status/${slug}/history?range=30d`)
}

export async function getPublicStatusIncidents(
  slug: string,
  limit = 20,
): Promise<{ items: PublicIncident[]; count: number }> {
  return apiFetch<{ items: PublicIncident[]; count: number }>(
    `/public/status/${slug}/incidents?limit=${limit}`,
  )
}

// ----------------------------------------------------
// Subscription & Entitlements API
// ----------------------------------------------------

export interface SubscriptionEntitlements {
  id: string
  name: string
  price_display: string
  price_raw: number
  billing_period: string
  description: string
  max_http_monitors: number
  min_http_interval_seconds: number
  min_http_interval_display: string
  max_heartbeat_monitors: number
  max_status_pages: number
  ssl_monitoring: boolean
  email_alerts: boolean
  http_incident_email_alerts: boolean
  in_app_notifications: boolean
  incident_history_days: number
  features: string[]
}

export interface SubscriptionBillingSummary {
  plan_id: string
  plan_name: string
  status: string
  status_display: string
  payment_method: string
  billing_cycle: string
  renewal_date: string | null
  invoices_count: number
  checkout_allowed?: boolean
  checkout_mode?: string
}

export interface SubscriptionResponse {
  plan: 'free' | 'pro'
  status: 'active' | 'expired' | 'canceled'
  name: string
  price_display: string
  billing_period: string
  description: string
  current_period_start: string | null
  current_period_end: string | null
  current_period_end_wib?: string | null
  remaining_seconds?: number | null
  is_expired_pro?: boolean
  auto_renew?: boolean
  cancel_at_period_end: boolean
  legacy_override: boolean
  upgrade_available: boolean
  checkout_allowed?: boolean

  entitlements: SubscriptionEntitlements
  billing_summary: SubscriptionBillingSummary
}

export interface SubscriptionUsageItemResponse {
  used: number
  limit: number
  remaining: number
  over_limit: boolean
  active_count?: number
  restricted_count?: number
}

export interface SubscriptionUsageResponse {
  plan: 'free' | 'pro'
  legacy_override: boolean
  http_monitors: SubscriptionUsageItemResponse
  heartbeat_monitors: SubscriptionUsageItemResponse
  status_pages: SubscriptionUsageItemResponse
}

export async function getSubscription(): Promise<SubscriptionResponse> {
  return apiFetch<SubscriptionResponse>('/subscription')
}

export async function getSubscriptionUsage(): Promise<SubscriptionUsageResponse> {
  return apiFetch<SubscriptionUsageResponse>('/subscription/usage')
}

export async function getSubscriptionPlans(): Promise<{ plans: SubscriptionEntitlements[] }> {
  return apiFetch<{ plans: SubscriptionEntitlements[] }>('/subscription/plans')
}

// ----------------------------------------------------
// QRISGate Billing & Payment API
// ----------------------------------------------------

export interface PaymentMethodItem {
  code: string
  name: string
  category: 'virtual_account' | 'ewallet' | 'qr' | 'card' | 'retail' | 'paylater' | 'other'
  category_label: string
  fee: number
  total_amount: number
  image_url: string | null
  active: boolean
}

export interface PaymentMethodsCategory {
  key: string
  label: string
}

export interface PaymentMethodsResponse {
  payment_methods: PaymentMethodItem[]
  categories: PaymentMethodsCategory[]
  provider_mode: string
  base_amount: number
  currency: string
}

export interface PaymentTransactionItem {
  id: number
  external_id: string
  plan: string
  amount: number
  currency: string
  status: 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED' | 'CANCELED'
  provider?: string
  provider_mode?: string
  va_number?: string | null
  qr_string?: string | null
  payment_method: string | null
  payment_channel: string | null
  checkout_url: string | null
  expires_at: string | null
  paid_at: string | null
  created_at: string
}

export interface CheckoutSessionResponse {
  transaction_id: number
  external_id: string
  checkout_url: string
  provider?: string
  provider_mode?: string
  payment_method?: string | null
  payment_channel?: string | null
  va_number?: string | null
  qr_string?: string | null
  amount: number
  total_amount?: number
  unique_code?: number
  currency: string
  status: string
  expires_at: string | null
  data?: {
    checkout_url: string
    total_amount: number
    unique_code: number
    qr_string?: string | null
    expires_at: string | null
    external_order_id?: string
    id?: string | number
  }
}

export interface TransactionStatusResponse {
  id: number | string
  external_id: string
  external_order_id?: string
  status: 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED' | 'CANCELED'
  plan: string
  amount: number
  total_amount?: number
  unique_code?: number
  currency: string
  provider?: string
  provider_mode?: string
  payment_method?: string | null
  payment_channel?: string | null
  checkout_url?: string | null
  va_number?: string | null
  qr_string?: string | null
  paid_at: string | null
  is_pro_active: boolean
  current_period_end?: string | null
  expires_at?: string | null
  data?: {
    id?: string | number
    transaction_id?: number
    external_order_id?: string
    status?: string
    amount?: number
    total_amount?: number
    unique_code?: number
    currency?: string
    plan?: string
    checkout_url?: string | null
    qr_string?: string | null
    paid_at?: string | null
    expires_at?: string | null
    is_pro_active?: boolean
  }
}

export async function getPaymentMethods(): Promise<PaymentMethodsResponse> {
  return apiFetch<PaymentMethodsResponse>('/billing/payment-methods')
}

export async function createCheckoutSession(
  plan = 'pro',
  provider = 'qrisgate',
  paymentMethod = 'QRIS',
): Promise<CheckoutSessionResponse> {
  return apiFetch<CheckoutSessionResponse>('/billing/checkout', {
    method: 'POST',
    body: JSON.stringify({ plan, provider, payment_method: paymentMethod }),
  })
}

export async function getBillingTransactions(
  limit = 20,
  offset = 0,
): Promise<{ items: PaymentTransactionItem[]; count: number }> {
  return apiFetch<{ items: PaymentTransactionItem[]; count: number }>(
    `/billing/transactions?limit=${limit}&offset=${offset}`,
  )
}

export async function getTransactionStatus(
  id: number | string,
): Promise<TransactionStatusResponse> {
  return apiFetch<TransactionStatusResponse>(`/billing/transactions/${id}/status`)
}

export async function getBillingOrder(
  orderId: number | string,
): Promise<TransactionStatusResponse> {
  return apiFetch<TransactionStatusResponse>(
    `/billing/order/${encodeURIComponent(String(orderId))}`,
  )
}

export async function getOrderStatus(
  orderId: number | string,
): Promise<TransactionStatusResponse> {
  return getBillingOrder(orderId)
}

export type AdminMetricValue = string | number | boolean | null
export type AdminMetricGroup = Record<string, AdminMetricValue>

export interface AdminOverview {
  users: AdminMetricGroup
  payments: AdminMetricGroup
  subscriptions: AdminMetricGroup
  monitoring: AdminMetricGroup
  infrastructure: AdminMetricGroup
}

export interface AdminPaymentItem {
  id: string | number
  external_id?: string | null
  order_id?: string | null
  user_id?: string | number | null
  user_email?: string | null
  provider?: string | null
  provider_mode?: string | null
  mode?: string | null
  payment_method?: string | null
  payment_reference?: string | null
  revenue_classification?: string | null
  status?: string | null
  amount?: number | null
  currency?: string | null
  paid_at?: string | null
  created_at?: string | null
}

export interface AdminUserItem {
  id: string | number
  name?: string | null
  email?: string | null
  is_admin?: boolean
  launch_cohort?: 'internal' | 'beta' | 'public' | null
  plan?: string | null
  subscription_status?: string | null
  pro_expires_at?: string | null
  monitor_count?: number | null
  heartbeat_count?: number | null
  status_page_count?: number | null
  created_at?: string | null
  last_login_at?: string | null
}

export interface AdminPaymentFilters {
  provider?: string
  status?: string
  mode?: string
  date_from?: string
  date_to?: string
  limit?: number
  offset?: number
}

function queryString(params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value))
  })
  return query.toString()
}

export async function getAdminOverview(): Promise<AdminOverview> {
  return apiFetch<AdminOverview>('/admin/overview')
}

export async function getAdminPayments(
  filters: AdminPaymentFilters = {},
): Promise<{ items: AdminPaymentItem[]; count: number }> {
  const query = queryString({
    provider: filters.provider,
    status: filters.status,
    mode: filters.mode,
    date_from: filters.date_from,
    date_to: filters.date_to,
    limit: filters.limit ?? 20,
    offset: filters.offset ?? 0,
  })
  return apiFetch<{ items: AdminPaymentItem[]; count: number }>(
    `/admin/payments?${query}`,
  )
}

export async function getAdminUsers(
  limit = 20,
  offset = 0,
): Promise<{ items: AdminUserItem[]; count: number }> {
  return apiFetch<{ items: AdminUserItem[]; count: number }>(
    `/admin/users?${queryString({ limit, offset })}`,
  )
}

export type ProductEventName =
  | 'onboarding_started'
  | 'pricing_viewed'
  | 'upgrade_clicked'
  | 'dashboard_viewed'
  | 'incident_viewed'
  | 'billing_viewed'
  | 'status_page_viewed'
  | 'feedback_opened'

export async function recordProductEvent(
  eventName: ProductEventName,
  properties: Record<string, string | number | boolean | null> = {},
): Promise<void> {
  await apiFetch('/analytics/events', {
    method: 'POST',
    body: JSON.stringify({ event_name: eventName, properties }),
  })
}

export type FeedbackCategory =
  | 'bug'
  | 'feature_request'
  | 'user_experience'
  | 'payment'
  | 'other'

export interface FeedbackPayload {
  category: FeedbackCategory
  message: string
  rating?: number | null
  page_path: string
}

export async function submitFeedback(
  payload: FeedbackPayload,
): Promise<{ id: number; status: string; message: string }> {
  return apiFetch('/feedback', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export interface RatioMetric {
  numerator: number
  denominator: number
  percent: number | null
}

export interface RetentionMetric {
  cohort_size: number
  retained_users: number
  retention_percent: number | null
  status: 'available' | 'insufficient_data'
}

export interface RetentionCohort {
  cohort_date: string
  users: number
  d1: { retained_users: number; retention_percent: number | null } | null
  d7: { retained_users: number; retention_percent: number | null } | null
  d30: { retained_users: number; retention_percent: number | null } | null
}

export interface AdminProductAnalytics {
  tracking_started_at: string | null
  overview: {
    total_users: number
    signups_tracked: number
    activated_users: number
    activation_rate: RatioMetric
    average_time_to_activation_seconds: number | null
    median_time_to_activation_seconds: number | null
    active_pro_users: number
    free_to_pro_conversion: RatioMetric
    pricing_to_checkout: RatioMetric
    checkout_to_payment: RatioMetric
    renewing_users: number
    d1_retention: RetentionMetric
    d7_retention: RetentionMetric
  }
  funnel: Array<{
    stage: string
    count: number
    previous_stage_count: number | null
    conversion_percent: number | null
    dropoff_percent: number | null
  }>
  retention: {
    d1: RetentionMetric
    d7: RetentionMetric
    d30: RetentionMetric
    cohorts: RetentionCohort[]
  }
  feature_adoption: {
    active_users_30d: number
    average_http_monitors_per_active_user: number | null
    users_with_http_monitor: RatioMetric
    users_with_heartbeat: RatioMetric
    users_with_status_page: RatioMetric
    pro_users_with_ssl: RatioMetric
    pro_users_with_email_alerts: RatioMetric
    billing_users: number
    incident_viewers: number
  }
}

export interface AdminSoftLaunch {
  beta_users: number
  activated_beta_users: number
  paying_beta_users: number
  beta_conversion: RatioMetric
  feedback_count: number
  open_feedback_items: number
  critical_errors_last_24h: number | null
  critical_errors_status: string
  payment_failures_last_24h: number
}

export interface AdminFeedbackItem {
  id: number
  user_id: number
  user_email: string
  category: FeedbackCategory
  message: string
  rating: number | null
  page_path: string
  status: string
  created_at: string
}

export async function getAdminProductAnalytics(): Promise<AdminProductAnalytics> {
  return apiFetch('/admin/analytics')
}

export async function getAdminSoftLaunch(): Promise<AdminSoftLaunch> {
  return apiFetch('/admin/soft-launch')
}

export async function getAdminFeedback(
  limit = 20,
  offset = 0,
): Promise<{ items: AdminFeedbackItem[]; count: number }> {
  return apiFetch(`/admin/feedback?${queryString({ limit, offset })}`)
}
