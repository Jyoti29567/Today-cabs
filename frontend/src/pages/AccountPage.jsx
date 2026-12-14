import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Pagination from '../components/Pagination'
import { SkeletonCards } from '../components/Skeleton'
import { useAuth } from '../context/useAuth'
import { apiFetch } from '../utils/api'
import Icon from '../components/Icon'

const PER_PAGE = 6

export default function AccountPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { id: confirmationRef } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { user, token, saveAuth, logout } = useAuth()

  const isRegisterPath = location.pathname.includes('register')
  const isMyBookings = location.pathname.includes('my-bookings')
  const isMyAccount = location.pathname.includes('my-account')
  const isConfirmation = Boolean(confirmationRef)

  const [tab, setTab] = useState(isRegisterPath ? 'register' : 'login')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const page = Math.max(1, Number(searchParams.get('page') || 1))
  const [bookings, setBookings] = useState([])
  const [bookingsMeta, setBookingsMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: PER_PAGE })
  const [bookingsLoading, setBookingsLoading] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState(location.state?.booking || null)

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' })
  const [profileMsg, setProfileMsg] = useState('')

  useEffect(() => {
    setTab(isRegisterPath ? 'register' : 'login')
    setError('')
  }, [isRegisterPath])

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', phone: user.phone || '' })
    }
  }, [user])

  const loadBookings = useCallback(async targetPage => {
    if (!token) return
    setBookingsLoading(true)
    try {
      const response = await apiFetch(`/api/my-bookings?page=${targetPage}&per_page=${PER_PAGE}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      })
      if (!response.ok) throw new Error('Unable to load bookings')
      const data = await response.json()
      setBookings(data.data || [])
      setBookingsMeta({
        current_page: data.current_page || 1,
        last_page: data.last_page || 1,
        total: data.total || 0,
        per_page: data.per_page || PER_PAGE,
      })
    } catch {
      setBookings([])
    } finally {
      setBookingsLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (isMyBookings && token) {
      loadBookings(page)
    }
  }, [isMyBookings, token, page, loadBookings])

  useEffect(() => {
    if (isConfirmation && !confirmedBooking && token && confirmationRef) {
      apiFetch(`/api/my-bookings/${confirmationRef}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      })
        .then(r => (r.ok ? r.json() : Promise.reject()))
        .then(data => {
          if (data.data) setConfirmedBooking(data.data)
        })
        .catch(() => {})
    }
  }, [isConfirmation, confirmedBooking, token, confirmationRef])

  const submitAuth = async event => {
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
        throw new Error(firstFieldErr || data.message || 'Unable to continue')
      }
      saveAuth(data.token, data.user)
      navigate('/my-bookings')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async event => {
    event.preventDefault()
    setProfileMsg('')
    try {
      const response = await apiFetch('/api/auth/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileForm),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Update failed')
      saveAuth(token, data.user)
      setProfileMsg('Profile saved successfully!')
    } catch (err) {
      setProfileMsg(err.message)
    }
  }

  const cancelBooking = async reference => {
    if (!token) return
    try {
      const response = await apiFetch(`/api/my-bookings/${reference}/cancel`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      })
      if (response.ok) {
        loadBookings(page)
      }
    } catch {
      // Ignore
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  if (isConfirmation) {
    return (
      <main className="generic-page">
        <section className="confirmation-state">
          <span>✓</span>
          <p className="kicker">BOOKING CONFIRMED</p>
          <h1>Booking {confirmationRef}</h1>
          {confirmedBooking ? (
            <div className="confirmation-details">
              <p><strong>{confirmedBooking.package?.title || confirmedBooking.activity?.name || 'India Holiday Booking'}</strong></p>
              <p>Date: {String(confirmedBooking.travel_date).slice(0, 10)} • Guests: {confirmedBooking.adults} Adults{confirmedBooking.children > 0 ? `, ${confirmedBooking.children} Children` : ''} • {confirmedBooking.variant}</p>
              <p>Payment: <strong style={{ textTransform: 'uppercase' }}>{confirmedBooking.payment_method || 'UPI'}</strong> ({confirmedBooking.payment_status})</p>
              <p>Total Payable: <strong>₹{Number(confirmedBooking.total).toLocaleString('en-IN')}</strong></p>
            </div>
          ) : (
            <p>Your India holiday reservation is confirmed. Our trip captain will reach out shortly.</p>
          )}
          <div className="account-actions">
            <Link className="generic-action" to={user ? '/my-bookings' : '/india-tour-packages'}>
              {user ? 'View My Bookings' : 'Explore More Packages'}
            </Link>
          </div>
        </section>
      </main>
    )
  }

  if (isMyBookings || isMyAccount) {
    if (!user || !token) {
      return (
        <main className="generic-page">
          <section>
            <p className="kicker">TODAYCABS ACCOUNT</p>
            <h1>Sign in to view your trips</h1>
            <p>Access your saved bookings, manage profile details and track upcoming India holidays.</p>
            <div className="account-actions">
              <Link className="generic-action" to="/login">Log in</Link>
              <Link className="generic-action secondary-outline" to="/register">Create account</Link>
            </div>
          </section>
        </main>
      )
    }

    return (
      <main className="customer-page">
        <aside className="customer-sidebar">
          <button type="button" className="customer-back-button" onClick={() => navigate(-1)}>
            <Icon name="chevronLeft" size={16} /> Back
          </button>
          <div className="customer-profile-summary">
            <div className="customer-avatar">{user.name?.slice(0, 1).toUpperCase() || 'T'}</div>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <span>TodayCabs member</span>
          </div>
          <nav>
            <Link className={isMyAccount ? 'active' : ''} to="/my-account"><Icon name="user" size={17} /> My Account</Link>
            <Link className={isMyBookings ? 'active' : ''} to="/my-bookings"><Icon name="ticket" size={17} /> My Bookings</Link>
            <Link to="/wishlist"><Icon name="heart" size={17} /> My Wishlist</Link>
            <button type="button" className="sidebar-logout" onClick={handleLogout}><Icon name="logout" size={17} /> Logout</button>
          </nav>
        </aside>

        <section className="customer-content">
          <header className="customer-content-header">
            <div>
              <p className="kicker">CUSTOMER DASHBOARD</p>
              <h1>{isMyBookings ? 'My bookings' : 'My account'}</h1>
              <span>{isMyBookings ? 'Track reservations, trip details and booking status.' : 'Keep your personal and contact information up to date.'}</span>
            </div>
            <button type="button" className="customer-header-back" onClick={() => navigate(-1)}>
              <Icon name="chevronLeft" size={16} /> Back
            </button>
          </header>

          {isMyBookings ? (
            bookingsLoading ? (
              <SkeletonCards count={PER_PAGE} className="customer-booking-list" />
            ) : bookings.length ? (
              <>
                <div className="customer-booking-list">
                  {bookings.map(booking => (
                    <article key={booking.id}>
                      <div>
                        <p className="booking-ref">{booking.booking_reference}</p>
                        <h3>{booking.package?.title || booking.activity?.name || 'India Trip Booking'}</h3>
                        <span>
                          Date: {String(booking.travel_date).slice(0, 10)} • {booking.adults} Adults
                          {booking.children > 0 ? `, ${booking.children} Children` : ''} • {booking.variant}
                          {booking.travellers?.length > 0 ? ` • ${booking.travellers.length} Travellers saved` : ''}
                        </span>
                      </div>
                      <div className="booking-item-right">
                        <strong>₹{Number(booking.total).toLocaleString('en-IN')}</strong>
                        <i className={`status-pill ${booking.status}`}>{booking.status}</i>
                        {booking.status !== 'cancelled' && (
                          <button
                            type="button"
                            className="cancel-booking-btn"
                            onClick={() => cancelBooking(booking.booking_reference)}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
                <Pagination
                  currentPage={bookingsMeta.current_page}
                  lastPage={bookingsMeta.last_page}
                  total={bookingsMeta.total}
                  perPage={bookingsMeta.per_page}
                  onPageChange={nextPage => setSearchParams({ page: String(nextPage) })}
                  itemLabel="bookings"
                />
              </>
            ) : (
              <div className="customer-empty">
                <span>▰</span>
                <h3>No bookings yet</h3>
                <p>Explore curated India holiday packages and book your next escape.</p>
                <Link className="generic-action" to="/india-tour-packages">Explore India Packages</Link>
              </div>
            )
          ) : (
            <form className="account-details" onSubmit={updateProfile}>
              <div className="account-form-heading">
                <h2>Personal information</h2>
                <p>Update the details used for your bookings and trip support.</p>
              </div>
              {profileMsg && <p className="profile-feedback">{profileMsg}</p>}
              <label>
                Full Name
                <input
                  required
                  value={profileForm.name}
                  onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                />
              </label>
              <label>
                Email Address
                <input value={user.email || ''} readOnly disabled />
              </label>
              <label>
                Phone Number
                <input
                  value={profileForm.phone}
                  onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </label>
              <button type="submit" className="generic-action">Save profile</button>
            </form>
          )}
        </section>
      </main>
    )
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="kicker">TODAYCABS ACCOUNT</p>
        <h1>{tab === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <div className="auth-tabs">
          <button
            type="button"
            className={tab === 'login' ? 'active' : ''}
            onClick={() => { setTab('login'); navigate('/login') }}
          >
            Log in
          </button>
          <button
            type="button"
            className={tab === 'register' ? 'active' : ''}
            onClick={() => { setTab('register'); navigate('/register') }}
          >
            Register
          </button>
        </div>
        {error && <div className="admin-login-error">{error}</div>}
        <form onSubmit={submitAuth}>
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
          <label>
            Email
            <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          </label>
          <label>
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
            <label>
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
          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? 'Please wait...' : tab === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>
      </section>
    </main>
  )
}
