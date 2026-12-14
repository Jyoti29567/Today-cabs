import { useEffect, useState } from 'react'
import { AdminButton, AdminFormSection } from './AdminUI'
import { apiFetch } from '../utils/api'

const emptyForm = {
  name: '',
  phone: '',
  current_password: '',
  password: '',
  password_confirmation: '',
}

export default function AdminProfileModal({ open, user, token, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({ ...emptyForm, name: user?.name || '', phone: user?.phone || '' }))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [open])

  if (!open) return null

  const submit = async event => {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      const response = await apiFetch('/api/admin/profile', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.errors ? Object.values(data.errors)[0]?.[0] : data.message || 'Unable to update admin profile.')
      }

      onSaved(data.user)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-editor-screen" role="presentation" onMouseDown={event => event.target === event.currentTarget && onClose()}>
      <section className="admin-editor-card admin-profile-editor" role="dialog" aria-modal="true" aria-labelledby="admin-profile-title">
        <header className="admin-editor-header">
          <div>
            <p>ACCOUNT SECURITY</p>
            <h2 id="admin-profile-title">Admin profile</h2>
            <span>Update your contact details or change your password.</span>
          </div>
          <AdminButton onClick={onClose}>Close</AdminButton>
        </header>

        {error && <div className="admin-login-error" role="alert">{error}</div>}

        <form className="admin-modal-form admin-editor-form" onSubmit={submit}>
          <AdminFormSection title="Profile details" description="Your email address is used to sign in and cannot be changed here.">
            <label>
              Full name
              <input required maxLength={100} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
            </label>
            <label>
              Email address
              <input type="email" value={user?.email || ''} readOnly />
            </label>
            <label className="full-span">
              Phone
              <input maxLength={20} value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} />
            </label>
          </AdminFormSection>

          <AdminFormSection title="Change password" description="Leave these fields blank to keep your current password.">
            <label>
              Current password
              <input type="password" autoComplete="current-password" value={form.current_password} onChange={event => setForm({ ...form, current_password: event.target.value })} />
            </label>
            <label>
              New password
              <input type="password" autoComplete="new-password" minLength={8} value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} />
            </label>
            <label className="full-span">
              Confirm new password
              <input type="password" autoComplete="new-password" minLength={8} value={form.password_confirmation} onChange={event => setForm({ ...form, password_confirmation: event.target.value })} />
            </label>
          </AdminFormSection>

          <div className="admin-modal-actions full-span">
            <AdminButton onClick={onClose}>Cancel</AdminButton>
            <AdminButton variant="primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save profile'}
            </AdminButton>
          </div>
        </form>
      </section>
    </div>
  )
}
