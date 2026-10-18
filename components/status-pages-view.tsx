'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Check,
  CircleAlert,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Pencil,
  Plus,
  RefreshCw,
  Server,
  Trash2,
  X,
} from 'lucide-react'
import {
  createStatusPage,
  deleteStatusPage,
  getMonitors,
  getStatusPage,
  getStatusPages,
  publishStatusPage,
  unpublishStatusPage,
  updateStatusPage,
  type CreateStatusPagePayload,
  type Monitor,
  type StatusPage,
  type StatusPageMonitorItem,
  type SubscriptionResponse,
  type SubscriptionUsageResponse,
  type User,
  getSubscription,
  getSubscriptionUsage,
} from '@/lib/api'
import { formatRelativeTime } from '@/lib/format'

interface StatusPagesViewProps {
  user: User
  onShowToast: (message: string) => void
}

const ACCENT_COLORS = [
  { name: 'Cyan', hex: '#00f0ff' },
  { name: 'Emerald', hex: '#22c55e' },
  { name: 'Amber', hex: '#eab308' },
  { name: 'Purple', hex: '#a855f7' },
  { name: 'Rose', hex: '#f43f5e' },
  { name: 'Blue', hex: '#3b82f6' },
]

export default function StatusPagesView({ user, onShowToast }: StatusPagesViewProps) {
  const [loading, setLoading] = useState(true)
  const [pages, setPages] = useState<StatusPage[]>([])
  const [monitors, setMonitors] = useState<Monitor[]>([])
  const [error, setError] = useState<string | null>(null)
  const [subscription, setSubscription] = useState<SubscriptionResponse | null>(null)
  const [usage, setUsage] = useState<SubscriptionUsageResponse | null>(null)

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingPageId, setEditingPageId] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Form fields
  const [formName, setFormName] = useState('')
  const [formSlug, setFormSlug] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [formAccent, setFormAccent] = useState('#00f0ff')
  const [formPublished, setFormPublished] = useState(false)
  const [formIncidents, setFormIncidents] = useState(true)
  const [selectedMonitorIds, setSelectedMonitorIds] = useState<Set<number>>(new Set())
  const [customNames, setCustomNames] = useState<Record<number, string>>({})
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)

  const loadData = useCallback(async () => {
    try {
      setError(null)
      const [pagesRes, monitorsRes] = await Promise.all([
        getStatusPages(),
        getMonitors(),
      ])
      setPages(pagesRes.items)
      setMonitors(monitorsRes.items || [])
    } catch (err: any) {
      setError(err?.message || 'Failed to load status pages.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
    getSubscription().then(setSubscription).catch(() => {})
    getSubscriptionUsage().then(setUsage).catch(() => {})
  }, [loadData])

  const openCreateModal = () => {
    setEditingPageId(null)
    setFormName('')
    setFormSlug('')
    setFormDescription('')
    setFormAccent('#00f0ff')
    setFormPublished(false)
    setFormIncidents(true)
    setSelectedMonitorIds(new Set())
    setCustomNames({})
    setSlugManuallyEdited(false)
    setFormError(null)
    setModalOpen(true)
  }

  const openEditModal = async (page: StatusPage) => {
    setEditingPageId(page.id)
    setFormName(page.name)
    setFormSlug(page.slug)
    setFormDescription(page.description || '')
    setFormAccent(page.accent_color || '#00f0ff')
    setFormPublished(page.is_published)
    setFormIncidents(page.show_incident_history)
    setSlugManuallyEdited(true)
    setFormError(null)

    // Load full detail with monitors
    try {
      const fullPage = await getStatusPage(page.id)
      const currentIds = new Set<number>()
      const names: Record<number, string> = {}
      if (fullPage.monitors) {
        fullPage.monitors.forEach((m) => {
          currentIds.add(m.monitor_id)
          if (m.display_name) {
            names[m.monitor_id] = m.display_name
          }
        })
      }
      setSelectedMonitorIds(currentIds)
      setCustomNames(names)
    } catch {
      setSelectedMonitorIds(new Set())
      setCustomNames({})
    }

    setModalOpen(true)
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setFormName(val)
    if (!slugManuallyEdited && !editingPageId) {
      const autoSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48)
      setFormSlug(autoSlug)
    }
  }

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlugManuallyEdited(true)
    setFormSlug(
      e.target.value
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '')
        .slice(0, 63),
    )
  }

  const toggleMonitorSelect = (mId: number) => {
    setSelectedMonitorIds((prev) => {
      const next = new Set(prev)
      if (next.has(mId)) {
        next.delete(mId)
      } else {
        next.add(mId)
      }
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formName.trim()) {
      setFormError('Status page name is required.')
      return
    }
    if (!formSlug.trim() || formSlug.length < 3) {
      setFormError('Slug must be at least 3 characters long.')
      return
    }

    if (formPublished && selectedMonitorIds.size === 0) {
      setFormError('At least one monitor must be selected before publishing.')
      return
    }

    setSubmitting(true)
    setFormError(null)

    const monitorItems: StatusPageMonitorItem[] = Array.from(selectedMonitorIds).map(
      (mId, idx) => ({
        monitor_id: mId,
        display_name: customNames[mId]?.trim() || null,
        display_order: idx,
      }),
    )

    try {
      if (editingPageId) {
        await updateStatusPage(editingPageId, {
          name: formName.trim(),
          slug: formSlug.trim(),
          description: formDescription.trim() || null,
          accent_color: formAccent,
          is_published: formPublished,
          show_incident_history: formIncidents,
          monitors: monitorItems,
        })
        onShowToast('Status page updated')
      } else {
        await createStatusPage({
          name: formName.trim(),
          slug: formSlug.trim(),
          description: formDescription.trim() || null,
          accent_color: formAccent,
          is_published: formPublished,
          show_incident_history: formIncidents,
          monitors: monitorItems,
        })
        onShowToast('Status page created')
      }
      setModalOpen(false)
      loadData()
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save status page.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleTogglePublish = async (page: StatusPage) => {
    try {
      if (page.is_published) {
        await unpublishStatusPage(page.id)
        onShowToast('Status page unpublished')
      } else {
        await publishStatusPage(page.id)
        onShowToast('Status page published')
      }
      loadData()
    } catch (err: any) {
      onShowToast(`Error: ${err?.message || 'Action failed'}`)
    }
  }

  const handleDelete = async (page: StatusPage) => {
    if (!window.confirm(`Delete status page "${page.name}"? This will not delete your monitors.`)) {
      return
    }
    try {
      await deleteStatusPage(page.id)
      onShowToast('Status page deleted')
      loadData()
    } catch (err: any) {
      onShowToast(`Error: ${err?.message || 'Failed to delete'}`)
    }
  }

  const handleCopyLink = (page: StatusPage) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const url = `${origin}/status/${page.slug}`
    navigator.clipboard.writeText(url)
    onShowToast('Public status link copied to clipboard')
  }

  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'https://monitor.raytech.cloud'

  return (
    <div className="settings-container" style={{ maxWidth: 960 }}>
      {/* Top Banner / Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <span className="eyebrow" style={{ color: 'var(--cyan)' }}>
            PUBLIC STATUS PAGES
          </span>
          <h2 style={{ fontSize: 20, margin: '4px 0', fontWeight: 600 }}>Status Pages</h2>
          <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>
            Create and manage public service health pages for your users and customers.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={openCreateModal}
          style={{ whiteSpace: 'nowrap' }}
        >
          <Plus size={16} />
          Create Status Page
        </button>
      </div>

      {loading ? (
        <div className="settings-card">
          <div className="skeleton-line" style={{ width: '40%', height: 24 }} />
          <div className="skeleton" style={{ height: 160, marginTop: 16, borderRadius: 'var(--radius)' }} />
        </div>
      ) : error ? (
        <div className="error-banner">
          <AlertTriangle size={16} />
          <span>{error}</span>
          <button type="button" onClick={loadData}>
            Retry
          </button>
        </div>
      ) : pages.length === 0 ? (
        <div
          className="settings-card"
          style={{ textAlign: 'center', padding: '50px 24px' }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(0, 240, 255, 0.08)',
              border: '1px solid rgba(0, 240, 255, 0.25)',
              color: 'var(--cyan)',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 16px',
            }}
          >
            <Globe size={22} />
          </div>
          <strong style={{ fontSize: 16, display: 'block', color: 'var(--text)' }}>
            No status pages yet
          </strong>
          <p style={{ color: 'var(--muted)', fontSize: 13, maxWidth: 420, margin: '8px auto 20px', lineHeight: 1.5 }}>
            Publish your monitoring availability to a clean, publicly accessible link that visitors can check without an account.
          </p>
          <button type="button" className="primary-button" onClick={openCreateModal} style={{ margin: '0 auto' }}>
            <Plus size={15} />
            Create your first page
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {pages.map((p) => {
            const publicUrl = `${originUrl}/status/${p.slug}`
            return (
              <div
                key={p.id}
                className="settings-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                  borderColor: p.is_published ? 'var(--border)' : 'rgba(255, 255, 255, 0.06)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <strong style={{ fontSize: 16, color: 'var(--text)' }}>{p.name}</strong>
                      <span
                        className={`status-badge ${p.is_published ? 'status-operational' : 'status-unknown'}`}
                        style={{ fontSize: 10, padding: '2px 8px', textTransform: 'uppercase' }}
                      >
                        {p.is_published ? 'Published' : 'Draft'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, fontSize: 12 }}>
                      <a
                        href={publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'var(--cyan)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      >
                        {publicUrl} <ExternalLink size={12} />
                      </a>
                    </div>

                    {p.description && (
                      <p style={{ color: 'var(--muted)', fontSize: 12, margin: '8px 0 0', lineHeight: 1.4 }}>
                        {p.description}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      className="icon-button"
                      title="Copy public link"
                      onClick={() => handleCopyLink(p)}
                    >
                      <Copy size={15} />
                    </button>

                    <button
                      type="button"
                      className="icon-button"
                      title="Open public page"
                      onClick={() => window.open(publicUrl, '_blank')}
                      disabled={!p.is_published}
                    >
                      <ExternalLink size={15} />
                    </button>

                    <button
                      type="button"
                      className="icon-button"
                      title="Edit status page"
                      onClick={() => openEditModal(p)}
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      className="icon-button"
                      title={p.is_published ? 'Unpublish' : 'Publish'}
                      onClick={() => handleTogglePublish(p)}
                    >
                      {p.is_published ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>

                    <button
                      type="button"
                      className="icon-button"
                      title="Delete status page"
                      onClick={() => handleDelete(p)}
                      style={{ color: '#fda4af' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    fontSize: 11,
                    color: 'var(--muted)',
                    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                    paddingTop: 12,
                  }}
                >
                  <span>
                    <strong>{p.monitor_count}</strong> {p.monitor_count === 1 ? 'service' : 'services'} monitored
                  </span>
                  <span>•</span>
                  <span>Incident history {p.show_incident_history ? 'enabled' : 'hidden'}</span>
                  <span>•</span>
                  <span>Updated {formatRelativeTime(p.updated_at)}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && !submitting && setModalOpen(false)}
        >
          <form
            className="modal"
            style={{ maxWidth: 600, width: '100%', boxSizing: 'border-box' }}
            onSubmit={handleSubmit}
          >
            <div className="modal-head">
              <div>
                <span className="eyebrow" style={{ color: 'var(--cyan)' }}>
                  {editingPageId ? 'EDIT STATUS PAGE' : 'NEW STATUS PAGE'}
                </span>
                <h3>{editingPageId ? 'Edit status page' : 'Create status page'}</h3>
              </div>
              <button
                type="button"
                className="icon-button"
                disabled={submitting}
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="error-banner" style={{ marginBottom: 16 }}>
                <CircleAlert size={16} />
                <span>{formError}</span>
              </div>
            )}

            {/* Quota reached notice */}
            {!editingPageId && pages.length >= (usage?.status_pages?.limit ?? (subscription?.plan === 'pro' ? 5 : 1)) && (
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
                    You've reached your {subscription?.plan === 'pro' ? 'Pro' : 'Free'} plan limit of{' '}
                    {usage?.status_pages?.limit ?? (subscription?.plan === 'pro' ? 5 : 1)} Public Status Page
                    {(usage?.status_pages?.limit ?? 1) > 1 ? 's' : ''}.
                  </strong>
                  <span style={{ color: 'var(--muted)', fontSize: 11 }}>
                    Upgrade to Pro to publish up to 5 public status pages.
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

            {/* Name */}
            <div className="form-field">
              <label>Page Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Raytech Cloud Services"
                value={formName}
                disabled={submitting}
                onChange={handleNameChange}
              />
            </div>

            {/* Slug with Live Preview */}
            <div className="form-field">
              <label>Public Slug (URL identifier)</label>
              <input
                type="text"
                required
                placeholder="e.g. raytech"
                value={formSlug}
                disabled={submitting}
                onChange={handleSlugChange}
              />
              <small style={{ color: 'var(--muted)', display: 'block', marginTop: 3, fontSize: 11 }}>
                Preview:{' '}
                <span style={{ color: 'var(--cyan)' }}>
                  {originUrl}/status/{formSlug || 'your-slug'}
                </span>
              </small>
            </div>

            {/* Description */}
            <div className="form-field">
              <label>Description (Optional)</label>
              <textarea
                rows={2}
                placeholder="Brief description displayed under the status page title"
                value={formDescription}
                disabled={submitting}
                onChange={(e) => setFormDescription(e.target.value)}
              />
            </div>

            {/* Accent Color */}
            <div className="form-field">
              <label>Accent Color</label>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                {ACCENT_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.name}
                    disabled={submitting}
                    onClick={() => setFormAccent(c.hex)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      backgroundColor: c.hex,
                      border: formAccent === c.hex ? '2px solid #fff' : '2px solid transparent',
                      cursor: 'pointer',
                      display: 'grid',
                      placeItems: 'center',
                      padding: 0,
                    }}
                  >
                    {formAccent === c.hex && <Check size={14} color="#000" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Monitors Selection */}
            <div className="form-field">
              <label>Select Services to Display ({selectedMonitorIds.size} selected)</label>
              {monitors.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--muted)', padding: '8px 0' }}>
                  No monitors found. Create a monitor first.
                </div>
              ) : (
                <div className="monitor-picker-box">
                  {monitors.map((m) => {
                    const isSelected = selectedMonitorIds.has(m.id as number)
                    return (
                      <div
                        key={m.id}
                        className={`monitor-picker-item ${isSelected ? 'selected' : ''}`}
                      >
                        <div
                          className="monitor-picker-row"
                          onClick={() => toggleMonitorSelect(m.id as number)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              disabled={submitting}
                              onChange={() => toggleMonitorSelect(m.id as number)}
                              onClick={(e) => e.stopPropagation()}
                            />
                            <strong style={{ fontSize: 13, color: 'var(--text)' }}>
                              {m.name}
                            </strong>
                            <span
                              style={{
                                fontSize: 10,
                                color: 'var(--muted)',
                                background: '#15171a',
                                border: '1px solid #262930',
                                padding: '1px 5px',
                                borderRadius: 3,
                                textTransform: 'uppercase',
                              }}
                            >
                              {m.type || 'http'}
                            </span>
                          </div>

                          <span
                            className={`status-badge status-${m.status}`}
                            style={{ fontSize: 10, padding: '2px 6px' }}
                          >
                            {m.status}
                          </span>
                        </div>

                        {isSelected && (
                          <div style={{ paddingLeft: 26, marginTop: 8 }}>
                            <input
                              type="text"
                              placeholder="Custom public display name (optional)"
                              style={{ fontSize: 12, padding: '6px 10px', height: 32 }}
                              value={customNames[m.id as number] || ''}
                              disabled={submitting}
                              onChange={(e) =>
                                setCustomNames({
                                  ...customNames,
                                  [m.id as number]: e.target.value,
                                })
                              }
                            />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Incident History Toggle */}
            <div className="settings-item-card" style={{ marginBottom: 12 }}>
              <div className="ssl-toggle-label">
                <strong>Show incident history</strong>
                <small>Display sanitized recent service disruptions publicly</small>
              </div>
              <label className="ssl-switch" aria-label="Toggle incident history" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={formIncidents}
                  disabled={submitting}
                  onChange={(e) => setFormIncidents(e.target.checked)}
                />
                <span className="ssl-slider" />
              </label>
            </div>

            {/* Publish Toggle */}
            <div className="settings-item-card" style={{ marginBottom: 20 }}>
              <div className="ssl-toggle-label">
                <strong>Publish immediately</strong>
                <small>Make this status page publicly accessible right away</small>
              </div>
              <label className="ssl-switch" aria-label="Toggle publish status" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={formPublished}
                  disabled={submitting}
                  onChange={(e) => setFormPublished(e.target.checked)}
                />
                <span className="ssl-slider" />
              </label>
            </div>

            <div className="modal-foot">
              <button
                type="button"
                className="secondary-button"
                disabled={submitting}
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="primary-button"
                disabled={
                  submitting ||
                  (!editingPageId &&
                    pages.length >= (usage?.status_pages?.limit ?? (subscription?.plan === 'pro' ? 5 : 1)))
                }
              >
                {submitting ? (
                  <>
                    <RefreshCw size={14} className="spin" />
                    Saving...
                  </>
                ) : !editingPageId &&
                  pages.length >= (usage?.status_pages?.limit ?? (subscription?.plan === 'pro' ? 5 : 1)) ? (
                  'Limit Reached'
                ) : editingPageId ? (
                  'Save Changes'
                ) : (
                  'Create Page'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
