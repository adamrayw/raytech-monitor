import { ComparisonFeature, SubscriptionPlan, SubscriptionPlanId } from './types'

export const FREE_PLAN: SubscriptionPlan = {
  id: 'free',
  name: 'Free',
  priceDisplay: 'Rp0',
  priceRaw: 0,
  billingPeriod: 'free forever',
  description: 'Essential monitoring for personal projects and small services.',
  features: [
    '3 HTTP monitors',
    '5-minute check intervals',
    '1 Heartbeat monitor',
    '1 Public Status Page',
    'Basic incident history',
    'In-app notification feed',
  ],
  limits: {
    httpMonitors: 3,
    minCheckIntervalSeconds: 300,
    minCheckIntervalDisplay: '5 minutes',
    heartbeatMonitors: 1,
    statusPages: 1,
    sslMonitoring: false,
    emailAlerts: false,
    incidentHistoryDays: 30,
    customDomainSupport: false,
  },
}

export const PRO_PLAN: SubscriptionPlan = {
  id: 'pro',
  name: 'Pro',
  badge: 'SOFT LAUNCH PRICE',
  isRecommended: true,
  priceDisplay: 'Rp29.000',
  priceRaw: 29000,
  billingPeriod: '/ 30 days',
  description: 'Advanced monitoring and alerting for production applications.',
  features: [
    '20 HTTP monitors',
    '1-minute check intervals',
    '20 Heartbeat monitors',
    '5 Public Status Pages',
    'SSL certificate expiry monitoring',
    'Instant email alerts & recovery reports',
    'Incident history tracking',
    'Uptime & response-time analytics',
  ],
  limits: {
    httpMonitors: 20,
    minCheckIntervalSeconds: 60,
    minCheckIntervalDisplay: '1 minute',
    heartbeatMonitors: 20,
    statusPages: 5,
    sslMonitoring: true,
    emailAlerts: true,
    incidentHistoryDays: 30,
    customDomainSupport: false,
  },
}

export const SUBSCRIPTION_PLANS: Record<SubscriptionPlanId, SubscriptionPlan> = {
  free: FREE_PLAN,
  pro: PRO_PLAN,
}

export const COMPARISON_FEATURES: ComparisonFeature[] = [
  {
    name: 'HTTP Monitors',
    description: 'Endpoint availability, response time and HTTP status checks',
    category: 'Monitoring',
    free: '3 monitors',
    pro: '20 monitors',
  },
  {
    name: 'Minimum Check Interval',
    description: 'Frequency of automated health checks',
    category: 'Monitoring',
    free: '5 minutes',
    pro: '1 minute',
    highlight: true,
  },
  {
    name: 'Heartbeat (Cron) Monitors',
    description: 'Background worker and periodic cron task monitoring',
    category: 'Monitoring',
    free: '1 monitor',
    pro: '20 monitors',
  },
  {
    name: 'SSL Certificate Monitoring',
    description: 'Automatic expiration tracking and invalid cert warnings',
    category: 'Monitoring',
    free: false,
    pro: true,
    highlight: true,
  },
  {
    name: 'Email Alerts & Digest',
    description: 'Instant notification on downtime and automatic resolution',
    category: 'Alerts & History',
    free: false,
    pro: true,
    highlight: true,
  },
  {
    name: 'Incident History Retention',
    description: 'Incident records and root-cause analyses retention',
    category: 'Alerts & History',
    free: 'Subject to retention',
    pro: 'Subject to retention',
  },
  {
    name: 'Uptime & Response Metrics',
    description: 'Interactive latency graphs and historical availability stats',
    category: 'Alerts & History',
    free: true,
    pro: true,
  },
  {
    name: 'Public Status Pages',
    description: 'Branded public status page for your users and customers',
    category: 'Status Pages',
    free: '1 page',
    pro: '5 pages',
  },
]
