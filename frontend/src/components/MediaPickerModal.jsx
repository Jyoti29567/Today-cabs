import { useCallback, useEffect, useState } from 'react'
import Icon from './Icon'
import { Skeleton } from './Skeleton'
import { apiFetch } from '../utils/api'

export function MediaPickerModal({ open, token, onClose, onSelect }) {
  const [items, setItems] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const loadMedia = useCallback(async (searchQuery = query, signal) => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({ per_page: '32' })
      if (searchQuery.trim()) params.set('q', searchQuery.trim())
      const response = await apiFetch(`/api/admin/media?${params}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        signal,
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load media')
      setItems(data.data || [])
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [token, query])

  useEffect(() => {
    if (!open || !token) return undefined

    const controller = new AbortController()
    const timer = setTimeout(() => loadMedia(query, controller.signal), query.trim() ? 250 : 0)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [open, token, query, loadMedia])

  if (!open) return null

  const handleUpload = async event => {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    const form = new FormData()
    form.append('file', file)
    form.append('alt_text', file.name.replace(/\.[^.]+$/, '').replaceAll('-', ' '))
    try {
      const response = await apiFetch('/api/admin/media', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        body: form,
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Upload failed')
      if (data.data?.url) {
        onSelect(data.data.url)
        onClose()
      } else {
        await loadMedia()
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <div className="admin-confirm-backdrop admin-media-picker-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="admin-media-picker-modal" role="dialog" aria-modal="true" aria-label="Select media">
        <header className="admin-media-picker-head">
          <div>
            <p>MEDIA LIBRARY</p>
            <h3>Choose or upload an image</h3>
          </div>
          <button type="button" className="admin-icon-close" onClick={onClose} aria-label="Close media picker">
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className="admin-media-picker-toolbar">
          <input
            value={query}
            onChange={e => {
              setQuery(e.target.value)
              setLoading(true)
              setError('')
            }}
            placeholder="Search uploaded images..."
          />
          <label className="admin-ui-button admin-ui-button-primary">
            <Icon name="upload" size={15} />
            <span>{uploading ? 'Uploading...' : 'Upload new'}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={handleUpload} disabled={uploading} hidden />
          </label>
        </div>

        {error && <div className="admin-login-error">{error}</div>}

        <div className="admin-media-picker-grid" aria-busy={loading}>
          {loading ? (
            Array.from({ length: 8 }, (_, index) => (
              <div className="admin-media-picker-skeleton-item" key={index} aria-hidden="true">
                <Skeleton variant="image" />
                <Skeleton variant="line" className="admin-media-picker-skeleton-name" />
              </div>
            ))
          ) : items.length === 0 ? (
            <p className="admin-media-picker-empty">No uploaded images yet. Upload an image above to use it here.</p>
          ) : (
            items.map(item => (
              <button
                type="button"
                key={item.id}
                className="admin-media-picker-item"
                onClick={() => {
                  onSelect(item.url)
                  onClose()
                }}
              >
                <img src={item.url} alt={item.alt_text || item.name} loading="lazy" decoding="async" />
                <span>{item.name}</span>
              </button>
            ))
          )}
        </div>
      </section>
    </div>
  )
}

export function MediaUrlField({
  label,
  value = '',
  onChange,
  token,
  placeholder = 'https://... or /storage/...',
  required = false,
  className = '',
}) {
  const [pickerOpen, setPickerOpen] = useState(false)

  return (
    <div className={`admin-media-field ${className}`.trim()}>
      <label>
        <span>{label}</span>
        <div className="admin-media-input-row">
          {value ? (
            <img src={value} alt={label} className="admin-media-thumb" onError={e => { e.currentTarget.style.display = 'none' }} />
          ) : (
            <span className="admin-media-thumb-placeholder" aria-hidden="true">
              <Icon name="image" size={16} />
            </span>
          )}
          <input
            required={required}
            value={value || ''}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
          />
          {token && (
            <button type="button" className="admin-media-browse-btn" onClick={() => setPickerOpen(true)}>
              <Icon name="image" size={14} /> Browse
            </button>
          )}
        </div>
      </label>
      <MediaPickerModal
        open={pickerOpen}
        token={token}
        onClose={() => setPickerOpen(false)}
        onSelect={url => onChange(url)}
      />
    </div>
  )
}
