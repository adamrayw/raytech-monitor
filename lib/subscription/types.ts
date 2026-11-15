export type SubscriptionPlanId = 'free' | 'pro'

export interface PlanLimits {
  httpMonitors: number
  minCheckIntervalSeconds: number
  minCheckIntervalDisplay: string
  heartbeatMonitors: number
  statusPages: number
  sslMonitoring: boolean
  emailAlerts: boolean
  httpIncidentEmailAlerts: boolean
  incidentHistoryDays: number
  customDomainSupport: boolean
}

export interface SubscriptionPlan {
  id: SubscriptionPlanId
  name: string
  priceDisplay: string
  priceRaw: number
  billingPeriod: string
  description: string
  badge?: string
  isRecommended?: boolean
  features: string[]
  limits: PlanLimits
}

export interface SubscriptionUsageItem {
  used: number
  limit: number
  label: string
  unit: string
  activeCount?: number
  restrictedCount?: number
}

export interface SubscriptionUsage {
  httpMonitors: SubscriptionUsageItem
  heartbeatMonitors: SubscriptionUsageItem
  statusPages: SubscriptionUsageItem
  isRealData: boolean
  loading?: boolean
}

export interface BillingSummary {
  planId: SubscriptionPlanId
  planName: string
  status: 'active' | 'free_tier' | 'trial' | 'past_due' | 'canceled'
  statusDisplay: string
  paymentMethod: string | null
  billingCycle: string | null
  renewalDate: string | null
  invoicesCount: number
}

export interface ComparisonFeature {
  name: string
  description?: string
  category: 'Pemantauan' | 'Alert dan riwayat' | 'Halaman status'
  free: string | boolean
  pro: string | boolean
  highlight?: boolean
}
