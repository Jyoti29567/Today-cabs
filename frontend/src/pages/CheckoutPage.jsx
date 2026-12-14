import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { useCms } from '../context/useCms'
import { packages as fallbackPackages } from '../data/travelData'
import { normalizeActivity, normalizePackage } from '../utils/formatters'
import { calculateTax, getPricingRules, resolveStayMultiplier } from '../utils/pricing'
import { LoadingStatus } from '../components/Skeleton'
import { apiFetch } from '../utils/api'

function getDefaultFutureDate(days = 14) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

function buildTravellerList(totalCount, currentList, leadName) {
  return Array.from({ length: totalCount }, (_, index) => {
    const existing = currentList[index] || {}
    return {
      name: existing.name || (index === 0 ? leadName : ''),
      age: existing.age || '',
      gender: existing.gender || 'Male',
    }
  })
}

export default function CheckoutPage({ openAuth }) {
  const { slug } = useParams()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user, token } = useAuth()
  const { settings: cmsSettings } = useCms()
  const pricingRules = useMemo(() => getPricingRules(cmsSettings), [cmsSettings])

  const isActivity = location.pathname.includes('/checkout/activity/')
  const fallback = fallbackPackages.find(item => item.slug === slug) || fallbackPackages[0]

  const [item, setItem] = useState(isActivity ? null : fallback)
  const [loadingItem, setLoadingItem] = useState(true)
  const [step, setStep] = useState(1)

  const [form, setForm] = useState(() => ({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    date: searchParams.get('date') || getDefaultFutureDate(isActivity ? 5 : 14),
    adults: searchParams.get('adults') || '2',
    children: searchParams.get('children') || '0',
    variant: searchParams.get('variant') || (isActivity ? '07:00 AM Morning Slot' : 'Standard'),
    coupon: '',
    payment_method: 'pay_later',
  }))

  const [travellers, setTravellers] = useState(() =>
    buildTravellerList(Number(form.adults) + Number(form.children), [], user?.name || '')
  )
  const [couponState, setCouponState] = useState({ code: '', discount: 0, message: '', error: '' })
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (user) {
      setForm(curr => ({
        ...curr,
        name: curr.name || user.name || '',
        email: curr.email || user.email || '',
        phone: curr.phone || user.phone || '',
      }))
    }
  }, [user])

  useEffect(() => {
    const totalCount = Number(form.adults) + Number(form.children)
    setTravellers(curr => buildTravellerList(totalCount, curr, form.name))
  }, [form.adults, form.children, form.name])

  useEffect(() => {
    let active = true
    setLoadingItem(true)
    const endpoint = isActivity ? `/api/activities/${slug}` : `/api/packages/${slug}`
    apiFetch(endpoint)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (!active) return
        if (data.data) {
          setItem(isActivity ? normalizeActivity(data.data) : normalizePackage(data.data))
        }
        setLoadingItem(false)
      })
      .catch(() => {
        if (!active) return
        setLoadingItem(false)
      })
    return () => { active = false }
  }, [slug, isActivity])

  const adults = Number(form.adults)
  const children = Number(form.children)
  const basePrice = Number(item?.price || 0)

  const unitPrice = useMemo(() => {
    if (isActivity) return basePrice
    const stayOption = item?.stayOptions?.find(option => option.name === form.variant)
    return Math.round(basePrice * resolveStayMultiplier(stayOption || { name: form.variant }, pricingRules))
  }, [basePrice, form.variant, isActivity, item?.stayOptions, pricingRules])

  const subtotal = Math.round(unitPrice * (adults + children * pricingRules.childMultiplier))
  const discount = couponState.code ? Math.min(couponState.discount, subtotal) : 0
  const tax = calculateTax(subtotal - discount, pricingRules)
  const total = Math.max(0, subtotal - discount) + tax

  if (loadingItem) {
    return <main className="generic-page"><LoadingStatus label="Loading checkout..." /></main>
  }

  const updateTraveller = (idx, field, value) => {
    setTravellers(curr => curr.map((t, i) => (i === idx ? { ...t, [field]: value } : t)))
  }

  const applyCoupon = async () => {
    const code = form.coupon.trim().toUpperCase()
    if (!code) {
      setCouponState({ code: '', discount: 0, message: '', error: 'Please enter a coupon code.' })
      return
    }
    try {
      const response = await apiFetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      })
      const data = await response.json()
      if (!response.ok || !data.valid) {
        setCouponState({ code: '', discount: 0, message: '', error: data.message || 'Invalid coupon code.' })
        return
      }
      setCouponState({
        code: data.code,
        discount: Number(data.discount_amount || 0),
        message: data.message,
        error: '',
      })
    } catch {
      setCouponState({ code: '', discount: 0, message: '', error: 'Unable to validate coupon right now.' })
    }
  }

  const submit = async event => {
    event.preventDefault()
    setSubmitError('')
    if (step < 3) {
      setStep(step + 1)
      return
    }
    if (!item?.id) {
      setSubmitError('Unable to locate booking item details. Please refresh and try again.')
      return
    }
    setSubmitting(true)
    try {
      const response = await apiFetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          ...(isActivity ? { activity_id: item.id } : { package_id: item.id }),
          customer_name: form.name,
          customer_email: form.email,
          customer_phone: form.phone,
          travel_date: form.date,
          adults,
          children,
          variant: form.variant,
          coupon: couponState.code || undefined,
          payment_method: form.payment_method,
          travellers,
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        const firstErr = data.errors ? Object.values(data.errors)[0]?.[0] : null
        throw new Error(firstErr || data.message || 'Unable to create booking')
      }
      navigate(`/booking-confirmation/${data.booking.booking_reference}`, {
        state: { booking: data.booking, fare: data.fare },
      })
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const todayStr = getDefaultFutureDate(0)
  const itemTitle = item?.title || item?.name || 'India Trip'
  const itemSub = isActivity
    ? `${item?.destinationName || 'India'} • ${form.variant}`
    : `${item?.location || 'India'} • ${item?.durationLabel || ''}`

  return (
    <main className="checkout-page">
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <div className="checkout-steps">
            <span className={step >= 1 ? 'active' : ''}>1 Trip &amp; Guests</span>
            <span className={step >= 2 ? 'active' : ''}>2 Traveller Details</span>
            <span className={step >= 3 ? 'active' : ''}>3 Payment &amp; Confirm</span>
          </div>

          {submitError && <div className="admin-login-error">{submitError}</div>}

          {step === 1 && (
            <section>
              <h1>{isActivity ? 'Select activity date & slot' : 'Select travel date & guests'}</h1>
              <label>
                {isActivity ? 'Activity date' : 'Travel date'}
                <input required type="date" min={todayStr} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              </label>
              <div className="traveller-inputs">
                <label>
                  Adults
                  <select value={form.adults} onChange={e => setForm({ ...form, adults: e.target.value })}>
                    {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </label>
                <label>
                  Children (25% off)
                  <select value={form.children} onChange={e => setForm({ ...form, children: e.target.value })}>
                    {[0, 1, 2, 3, 4].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </label>
              </div>
              {isActivity ? (
                <label>
                  Time slot
                  <select value={form.variant} onChange={e => setForm({ ...form, variant: e.target.value })}>
                    <option value="07:00 AM Morning Slot">07:00 AM Morning Slot</option>
                    <option value="10:30 AM Midday Slot">10:30 AM Midday Slot</option>
                    <option value="03:30 PM Sunset Slot">03:30 PM Sunset Slot</option>
                  </select>
                </label>
              ) : (
                <label>
                  Stay &amp; cab category
                  <select value={form.variant} onChange={e => setForm({ ...form, variant: e.target.value })}>
                    <option value="Standard">Standard (3★ Stays + Sedan/SUV)</option>
                    <option value="Premium">Premium (4★ Boutique + Innova Crysta +18%)</option>
                    <option value="Luxury">Luxury (5★ Resorts + Private Captain +32%)</option>
                  </select>
                </label>
              )}
            </section>
          )}

          {step === 2 && (
            <section>
              <h1>Contact &amp; Traveller Details</h1>
              {!user && (
                <p className="checkout-login-hint">
                  Have an account?{' '}
                  <button
                    type="button"
                    className="inline-link-btn"
                    onClick={() => (openAuth ? openAuth('login') : navigate('/login'))}
                  >
                    Log in
                  </button>{' '}
                  to save this trip directly to My Bookings.
                </p>
              )}
              <div className="lead-contact-box">
                <h3>Lead Contact Person</h3>
                <label>
                  Full name
                  <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Lead traveller full name" />
                </label>
                <div className="traveller-inputs">
                  <label>
                    Email address
                    <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
                  </label>
                  <label>
                    Phone / WhatsApp
                    <input required type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
                  </label>
                </div>
              </div>

              <div className="multi-travellers-box">
                <h3>All Travellers ({travellers.length})</h3>
                {travellers.map((tr, idx) => (
                  <div className="traveller-row-card" key={idx}>
                    <strong>Traveller {idx + 1} {idx < adults ? '(Adult)' : '(Child)'}</strong>
                    <div className="traveller-row-grid">
                      <input
                        required
                        placeholder="Full name as on ID"
                        value={tr.name}
                        onChange={e => updateTraveller(idx, 'name', e.target.value)}
                      />
                      <input
                        required
                        type="number"
                        min="1"
                        max="100"
                        placeholder="Age"
                        value={tr.age}
                        onChange={e => updateTraveller(idx, 'age', e.target.value)}
                      />
                      <select value={tr.gender} onChange={e => updateTraveller(idx, 'gender', e.target.value)}>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {step === 3 && (
            <section>
              <h1>Promo Code &amp; Payment</h1>
              <div className="review-trip-summary">
                <div><strong>Trip:</strong> {itemTitle}</div>
                <div><strong>Date:</strong> {form.date} • <strong>Option:</strong> {form.variant}</div>
                <div><strong>Travellers:</strong> {travellers.map(t => `${t.name}${t.age ? ` (${t.age})` : ''}`).join(', ')}</div>
              </div>

              <label>
                Apply Promo Code (INDIA10, WELCOME500, FESTIVE15, HONEYMOON2000)
                <div className="coupon-row">
                  <input
                    value={form.coupon}
                    onChange={e => setForm({ ...form, coupon: e.target.value })}
                    placeholder="Enter coupon code"
                  />
                  <button type="button" onClick={applyCoupon}>Apply</button>
                </div>
              </label>
              {couponState.message && <p className="coupon-msg success">{couponState.message}</p>}
              {couponState.error && <p className="coupon-msg error">{couponState.error}</p>}

              <div className="payment-methods-box">
                <h3>Select Payment Method</h3>
                <p className="payment-availability-note" role="status">
                  Online payments are unavailable until a payment gateway is configured. You can reserve now and arrange payment with the TodayCabs team.
                </p>
                <div className="payment-method-tabs">
                  {[
                    ['upi', 'UPI / QR', 'Gateway not configured', true],
                    ['card', 'Credit / Debit Card', 'Gateway not configured', true],
                    ['netbanking', 'Net Banking', 'Gateway not configured', true],
                    ['pay_later', 'Pay on Confirmation', 'Reserve now, arrange payment with our team', false],
                  ].map(([key, label, sub, disabled]) => (
                    <label
                      key={key}
                      className={`payment-option${form.payment_method === key ? ' selected' : ''}${disabled ? ' unavailable' : ''}`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        checked={form.payment_method === key}
                        disabled={disabled}
                        onChange={() => setForm({ ...form, payment_method: key })}
                      />
                      <span>
                        <strong>{label}</strong>
                        <small>{sub}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </section>
          )}

          <div className="checkout-actions">
            {step > 1 && <button type="button" onClick={() => setStep(step - 1)}>Back</button>}
            <button type="submit" disabled={loadingItem || submitting}>
              {submitting
                ? 'Processing...'
                : step === 3
                ? (form.payment_method === 'pay_later' ? 'Confirm Reservation' : `Pay ₹${total.toLocaleString('en-IN')} & Confirm`)
                : 'Continue'}
            </button>
          </div>
        </form>

        <aside className="checkout-summary">
          {item?.image && <img src={item.image} alt={itemTitle} />}
          <h2>{itemTitle}</h2>
          <p>{itemSub}</p>
          <div className="fare-breakdown">
            <div><span>{isActivity ? 'Activity' : 'Package'} ({adults}A{children > 0 ? `, ${children}C` : ''})</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
            {discount > 0 && (
              <div className="fare-discount"><span>Coupon ({couponState.code})</span><span>−₹{discount.toLocaleString('en-IN')}</span></div>
            )}
            <div><span>GST &amp; Taxes ({pricingRules.taxPercent}%)</span><span>₹{tax.toLocaleString('en-IN')}</span></div>
            <div className="fare-total"><strong>Total Payable</strong><strong>₹{total.toLocaleString('en-IN')}</strong></div>
          </div>
          <div className="checkout-safe-note">
            <span>✓ Instant Voucher Generation</span>
            <span>✓ 100% India Verified Operations</span>
            <span><Link to="/cancellation-policy">View Cancellation Policy</Link></span>
          </div>
        </aside>
      </div>
    </main>
  )
}
