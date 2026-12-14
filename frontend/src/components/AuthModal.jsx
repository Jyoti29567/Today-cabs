import { useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'
import { apiFetch } from '../utils/api'

export default function AuthModal({ open, initialTab = 'login', onClose }) {
  const { saveAuth } = useAuth()
  const [tab, setTab] = useState(initialTab)
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setTab(initialTab)
      setError('')
    }
  }, [open, initialTab])

  if (!open) return null

  const submit = async event => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const endpoint = tab === 'register' ? '/api/auth/register' : '/api/auth/login'
      const payload = tab === 'register' ? form : { email: form.email, password: form.password }
      const response = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await response.json()
      if (!response.ok) {
        const firstFieldErr = data.errors ? Object.values(data.errors)[0]?.[0] : null
        throw new Error(firstFieldErr || data.message || 'Unable to authenticate')
      }
      saveAuth(data.token, data.user)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
      <div className="enquiry-modal auth-modal" role="dialog" aria-modal="true" aria-label="Account login or registration">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <aside className="auth-modal-visual" aria-hidden="true">
          <div className="auth-modal-brand">TodayCabs <span>India Travel</span></div>
          <div className="auth-modal-visual-copy">
            <p>YOUR NEXT INDIA JOURNEY</p>
            <h3>Your adventure starts here</h3>
            <span>Handpicked holidays, trusted local experts and memorable experiences across India.</span>
          </div>
        </aside>
        <div className="auth-modal-content">
          <p className="kicker">TODAYCABS INDIA ACCOUNT</p>
          <h2>{tab === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth-modal-intro">
            {tab === 'login'
              ? 'Sign in to manage bookings, saved trips and personalised travel plans.'
              : 'Join TodayCabs to save trips, manage bookings and plan your next India holiday.'}
          </p>
          <div className="auth-tabs">
            <button type="button" className={tab === 'login' ? 'active' : ''} onClick={() => { setTab('login'); setError('') }}>
              Log in
            </button>
            <button type="button" className={tab === 'register' ? 'active' : ''} onClick={() => { setTab('register'); setError('') }}>
              Register
            </button>
          </div>
          {error && <div className="admin-login-error">{error}</div>}
          <form onSubmit={submit} className="auth-modal-form">
            {tab === 'register' && (
              <>
                <label>
                  Full name
                  <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Priya Sharma" />
                </label>
                <label>
                  Phone number
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
                </label>
              </>
            )}
            <label className="full-span">
              Email address
              <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
            </label>
            <label className="full-span">
              Password
              <div className="password-field">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  minLength={tab === 'register' ? 8 : 1}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder={tab === 'register' ? 'Minimum 8 characters' : 'Enter password'}
                />
                <button type="button" className="toggle-pwd" onClick={() => setShowPassword(s => !s)}>
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>
            {tab === 'register' && (
              <label className="full-span">
                Confirm password
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={form.password_confirmation}
                  onChange={e => setForm({ ...form, password_confirmation: e.target.value })}
                  placeholder="Re-enter password"
                />
              </label>
            )}
            <button type="submit" className="submit-enquiry" disabled={loading}>
              {loading ? 'Please wait...' : tab === 'login' ? 'Log in' : 'Create account'}
            </button>
          </form>
          {tab === 'register' && (
            <p className="auth-modal-switch">
              Already have an account? <button type="button" onClick={() => { setTab('login'); setError('') }}>Log in</button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
