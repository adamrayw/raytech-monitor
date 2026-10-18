import { BillingSummary, SubscriptionPlanId, SubscriptionUsage } from './types'
import { FREE_PLAN } from './plans'

/**
 * Default mock subscription state for initial UI integration.
 * In production, this data will be loaded from the backend subscription API.
 * Never display fictional invoices, transactions, or fake payment methods.
 */
export const DEFAULT_BILLING_SUMMARY: BillingSummary = {
  planId: 'free',
  planName: FREE_PLAN.name,
  status: 'free_tier',
  statusDisplay: 'Free Plan',
  paymentMethod: null,
  billingCycle: null,
  renewalDate: null,
  invoicesCount: 0,
}

/**
 * Fallback usage data used only if API calls fail or in preview mode.
 * Real monitor & status page counts are dynamically derived from getMonitors() and getStatusPages().
 */
export const FALLBACK_SUBSCRIPTION_USAGE: SubscriptionUsage = {
  httpMonitors: {
    used: 0,
    limit: FREE_PLAN.limits.httpMonitors,
    label: 'HTTP Monitors',
    unit: 'monitors',
  },
  heartbeatMonitors: {
    used: 0,
    limit: FREE_PLAN.limits.heartbeatMonitors,
    label: 'Heartbeat Monitors',
    unit: 'monitors',
  },
  statusPages: {
    used: 0,
    limit: FREE_PLAN.limits.statusPages,
    label: 'Public Status Pages',
    unit: 'pages',
  },
  isRealData: false,
}

export function getCurrentUserPlanId(): SubscriptionPlanId {
  // During UI phase, always returns 'free'
  return 'free'
}
