import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCms } from '../context/useCms'
import { LoadingStatus } from '../components/Skeleton'
import { normalizeActivity } from '../utils/formatters'
import { calculateTax, getPricingRules } from '../utils/pricing'
import { apiFetch } from '../utils/api'
import Seo from '../components/Seo'

export default function ActivityDetailPage({ openEnquiry }) {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { settings: cmsSettings } = useCms()
  const pricingRules = getPricingRules(cmsSettings)
  const [activity, setActivity] = useState(null)
  const [related, setRelated] = useState([])
  const [slots, setSlots] = useState(['07:00 AM Morning Slot', '10:30 AM Midday Slot', '03:30 PM Sunset Slot'])
  const [highlights, setHighlights] = useState([])
  const [loading, setLoading] = useState(true)

  const [date, setDate] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 5)
    return d.toISOString().split('T')[0]
  })
  const [slot, setSlot] = useState('07:00 AM Morning Slot')
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)
  const [todayStr] = useState(() => new Date().toISOString().split('T')[0])

  useEffect(() => {
    setLoading(true)
    apiFetch(`/api/activities/${slug}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (data.data) setActivity(normalizeActivity(data.data))
        if (Array.isArray(data.related_activities)) setRelated(data.related_activities.map(normalizeActivity))
        if (Array.isArray(data.time_slots) && data.time_slots.length) {
          setSlots(data.time_slots)
          setSlot(data.time_slots[0])
        }
        if (Array.isArray(data.highlights)) setHighlights(data.highlights)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [slug])

  if (loading) {
    return <main className="generic-page"><LoadingStatus label="Loading activity..." /></main>
  }

  if (!activity) {
    return (
      <main className="generic-page">
        <section>
          <h1>Activity Not Found</h1>
          <p>Explore curated India activities and adventure experiences.</p>
          <Link className="generic-action" to="/activities">Browse All Activities</Link>
        </section>
      </main>
    )
  }

  const subtotal = Math.round(activity.price * (adults + children * pricingRules.childMultiplier))
  const taxes = calculateTax(subtotal, pricingRules)
  const total = subtotal + taxes

  const proceedToBooking = () => {
    const params = new URLSearchParams({
      date,
      adults: String(adults),
      children: String(children),
      variant: slot,
    })
    navigate(`/checkout/activity/${activity.slug}?${params.toString()}`)
  }

  return (
    <main className="detail-page">
      <Seo title={activity.meta_title || activity.name} description={activity.meta_description || activity.description} keywords={activity.meta_keywords} image={activity.og_image || activity.image} canonical={activity.canonical_url} indexable={activity.is_indexable} />
      <div className="breadcrumbs-bar">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/activities">India Activities</Link>
        {activity.destinationSlug && (
          <>
            <span>/</span>
            <Link to={`/destination/${activity.destinationSlug}`}>{activity.destinationName}</Link>
          </>
        )}
        <span>/</span>
        <strong>{activity.name}</strong>
      </div>

      <section className="detail-hero">
        <img src={activity.image} alt={activity.name} />
        <div>
          <p>{activity.destinationName} • INDIA EXPERIENCE</p>
          <h1>{activity.name}</h1>
          <div className="detail-meta">
            <span>★ 4.8 Verified Experience</span>
            <span>⚡ Instant Confirmation</span>
          </div>
        </div>
      </section>

      <div className="detail-layout">
        <div className="detail-content">
          <section>
            <h2>About this activity</h2>
            <p>{activity.description}</p>
            {highlights.length > 0 && (
              <div className="highlight-box">
                {highlights.map(item => <span key={item}>✓ {item}</span>)}
              </div>
            )}
          </section>

          <section>
            <h2>Inclusions &amp; Safety Guidelines</h2>
            <div className="inclusion-grid">
              <div>
                <h4>Included</h4>
                <ul>
                  <li>Certified local instructor / activity guide</li>
                  <li>All required safety gear &amp; equipment</li>
                  <li>Instant digital confirmation voucher</li>
                </ul>
              </div>
              <div>
                <h4>Things to Note</h4>
                <ul className="excluded">
                  <li>Reach meeting point 20 mins before slot</li>
                  <li>Subject to weather conditions in India</li>
                  <li>Carry valid Govt. photo ID</li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        <aside className="booking-card">
          <p>Per person</p>
          <div className="booking-price">
            <strong>₹{activity.price.toLocaleString('en-IN')}</strong>
            <small>/ adult</small>
          </div>
          <label>
            Activity date
            <input type="date" min={todayStr} value={date} onChange={e => setDate(e.target.value)} />
          </label>
          <label>
            Select time slot
            <select value={slot} onChange={e => setSlot(e.target.value)}>
              {slots.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <div className="traveller-inputs">
            <label>
              Adults
              <select value={adults} onChange={e => setAdults(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6, 8].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label>
              Children (25% off)
              <select value={children} onChange={e => setChildren(Number(e.target.value))}>
                {[0, 1, 2, 3, 4].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          </div>
          <div className="fare-breakdown">
            <div><span>Activity ({adults}A{children > 0 ? `, ${children}C` : ''})</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
            <div><span>GST &amp; Taxes ({pricingRules.taxPercent}%)</span><span>₹{taxes.toLocaleString('en-IN')}</span></div>
            <div className="fare-total"><strong>Total</strong><strong>₹{total.toLocaleString('en-IN')}</strong></div>
          </div>
          <button type="button" className="book-now" onClick={proceedToBooking}>
            Book Now
          </button>
          <button type="button" className="callback-book" onClick={() => openEnquiry(`${activity.name} (${activity.destinationName})`)}>
            Request callback
          </button>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <div>
              <p className="kicker">MORE EXPERIENCES</p>
              <h2>Similar India activities</h2>
            </div>
            <Link className="view-all" to="/activities">View all →</Link>
          </div>
          <div className="activity-grid">
            {related.map(act => (
              <article className="activity-card" key={act.slug}>
                <Link to={`/activities/${act.slug}`} className="activity-photo">
                  <img src={act.image} alt={act.name} />
                  <span className="activity-dest-tag">{act.destinationName}</span>
                </Link>
                <div className="activity-body">
                  <h3><Link to={`/activities/${act.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>{act.name}</Link></h3>
                  <p>{act.description}</p>
                  <div className="activity-foot">
                    <div>
                      <small>Per person</small>
                      <strong>₹{act.price.toLocaleString('en-IN')}</strong>
                    </div>
                    <Link to={`/activities/${act.slug}`} className="activity-cta" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                      Book Now
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
