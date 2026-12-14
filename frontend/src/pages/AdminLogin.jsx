import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { apiFetch } from '../utils/api'

export default function AdminLogin() {
  const navigate = useNavigate()
  const { saveAuth } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async event => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Login failed')
      if (!data.user?.is_admin) throw new Error('This account does not have administrator access')
      saveAuth(data.token, data.user)
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={submit}>
        <Link className="admin-login-brand" to="/"><img src="/todaycabs-logo.png" alt="TodayCabs"/></Link>
        <p className="kicker">SECURE ADMIN PORTAL</p>
        <h1>Welcome back</h1>
        <p className="admin-login-copy">Sign in to manage India destinations, packages, bookings and enquiries.</p>
        {error && <div className="admin-login-error">{error}</div>}
        <label>
          Email address
          <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="Enter your admin email"/>
        </label>
        <label>
          Password
          <input type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Enter password"/>
        </label>
        <button type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in to admin'}</button>
        <Link className="back-site" to="/">← Back to website</Link>
      </form>
    </main>
  )
}
