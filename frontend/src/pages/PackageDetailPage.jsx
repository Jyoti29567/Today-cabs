import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PackageCard from '../components/PackageCard'
import Pagination from '../components/Pagination'
import { useAuth } from '../context/useAuth'
import { useCms } from '../context/useCms'
import { faqs as fallbackFaqs, packageGalleries, packages as fallbackPackages } from '../data/travelData'
import { normalizeActivity, normalizePackage } from '../utils/formatters'
import { calculateTax, getPricingRules, resolveStayMultiplier } from '../utils/pricing'
import { apiFetch } from '../utils/api'
import Seo from '../components/Seo'

const GALLERY_FALLBACKS = {
  stay: [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=85',
  ],
  activities: [
    'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1000&q=85',
  ],
}

const DEFAULT_POLICIES = {
  confirmation: [
    'Instant booking acknowledgement via email & WhatsApp upon checkout.',
    'Final hotel vouchers & cab captain details are confirmed within 24 hours.',
    'Equivalent or higher category stay is provided on peak Indian holiday dates if a listed hotel is sold out.',
  ],
  refund: [
    'Eligible refunds are processed to the original UPI, card, or bank account within 7–10 working days.',
    'Unused services or voluntary early checkouts are non-refundable.',
  ],
  cancellation: [
    '30 days or more prior to travel date: 85% refund (15% administrative fee).',
    '15 to 29 days prior to travel date: 50% of total package cost charged as cancellation fee.',
    '0 to 14 days prior to travel date or no-show: 100% cancellation charge applies.',
  ],
  payment: [
    'Pay seamlessly via UPI, Credit/Debit Card, NetBanking, or Pay-at-Confirmation.',
    'Use promo codes INDIA10 or FESTIVE15 during checkout for festive savings.',
    '100% of total tour cost is payable prior to the departure date.',
  ],
}

function getSaleRemaining(targetMs) {
  const diff = Math.max(0, targetMs - Date.now())
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  }
}

export default function PackageDetailPage({ openEnquiry, wishlist = [], toggleWishlist }) {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user, token } = useAuth()
  const { settings: cmsSettings } = useCms()
  const pricingRules = useMemo(() => getPricingRules(cmsSettings), [cmsSettings])
  const tabsAnchorRef = useRef(null)
  const enquiryNameRef = useRef(null)

  const fallback = useMemo(
    () => normalizePackage(fallbackPackages.find(item => item.slug === slug) || fallbackPackages[0]),
    [slug]
  )
  const [pkg, setPkg] = useState(fallback)
  const [departures, setDepartures] = useState([])
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [popularReviews, setPopularReviews] = useState([])
  const [ratingBreakdown, setRatingBreakdown] = useState(null)
  const [destinationActivities, setDestinationActivities] = useState([])
  const [reviewMeta, setReviewMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 5 })
  const [activePhoto, setActivePhoto] = useState(0)
  const [showGallery, setShowGallery] = useState(false)
  const [galleryFilter, setGalleryFilter] = useState('all')
  const [activeTab, setActiveTab] = useState('itinerary')
  const [activeDayIndex, setActiveDayIndex] = useState(0)
  const [openDays, setOpenDays] = useState([0])

  const [selectedDuration, setSelectedDuration] = useState(fallback.duration)
  const [selectedRoute, setSelectedRoute] = useState('')
  const [variant, setVariant] = useState('Standard')

  const [date, setDate] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 14)
    return d.toISOString().split('T')[0]
  })
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)

  const [reviewForm, setReviewForm] = useState({
    name: user?.name || '',
    travelled_from: 'Mumbai',
    rating: '5',
    comment: '',
  })
  const [reviewMsg, setReviewMsg] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  const [enquiryContact, setEnquiryContact] = useState({ name: '', email: '', phone: '' })
  const [enquiryMessage, setEnquiryMessage] = useState('')
  const [enquiryStatus, setEnquiryStatus] = useState({ type: '', message: '' })
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false)

  const [saleTarget] = useState(() => Date.now() + (6 * 24 + 8) * 60 * 60 * 1000 + 25 * 60 * 1000)
  const [countdown, setCountdown] = useState(() => getSaleRemaining(Date.now() + (6 * 24 + 8) * 60 * 60 * 1000))

  useEffect(() => {
    const timer = window.setInterval(() => setCountdown(getSaleRemaining(saleTarget)), 1000)
    return () => window.clearInterval(timer)
  }, [saleTarget])

  useEffect(() => {
    if (user?.name && !reviewForm.name) {
      setReviewForm(f => ({ ...f, name: user.name }))
    }
  }, [user, reviewForm.name])

  useEffect(() => {
    setActivePhoto(0)
    setGalleryFilter('all')
    setActiveTab('itinerary')
    setActiveDayIndex(0)
    setOpenDays([0])
    setVariant('Standard')
    setAdults(2)
    setChildren(0)
    setPkg(fallback)
    setSelectedDuration(fallback.duration)

    apiFetch(`/api/packages/${slug}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (data.data) {
          const normalized = normalizePackage(data.data)
          setPkg(normalized)
          setSelectedDuration(normalized.duration)
          setSelectedRoute(normalized.location)
        }
        if (Array.isArray(data.departure_dates)) {
          setDepartures(data.departure_dates)
          if (data.departure_dates[0]?.departure_date) {
            setDate(data.departure_dates[0].departure_date)
          }
        }
        if (data.reviews) {
          setReviews(data.reviews.data || [])
          setReviewMeta({
            current_page: data.reviews.current_page || 1,
            last_page: data.reviews.last_page || 1,
            total: data.reviews.total || 0,
            per_page: data.reviews.per_page || 5,
          })
        }
        setPopularReviews(Array.isArray(data.popular_reviews) ? data.popular_reviews : [])
        setRatingBreakdown(data.rating_breakdown || null)
        setDestinationActivities(
          Array.isArray(data.destination_activities)
            ? data.destination_activities.map(normalizeActivity)
            : []
        )
        if (Array.isArray(data.related_packages)) {
          setRelated(data.related_packages.map(normalizePackage))
        }
      })
      .catch(() => {})
  }, [slug, fallback])

  const loadReviewsPage = nextPage => {
    apiFetch(`/api/packages/${slug}/reviews?page=${nextPage}&per_page=5`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        setReviews(data.data || [])
        setReviewMeta({
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          total: data.total || 0,
          per_page: data.per_page || 5,
        })
      })
      .catch(() => {})
  }

  const categorizedGallery = useMemo(() => {
    const seen = new Set()
    const items = []
    const pushItem = (url, category, caption) => {
      if (!url || seen.has(url)) return
      seen.add(url)
      items.push({ url, category, caption: caption || pkg.title })
    }

    pushItem(pkg.image, 'destination', `${pkg.destinationName} Cover`)
    if (Array.isArray(pkg.images)) {
      pkg.images.forEach(img => {
        const url = img.image || img.url
        const cat = (img.category || 'destination').toLowerCase()
        pushItem(url, ['destination', 'stay', 'activities'].includes(cat) ? cat : 'destination', img.caption)
      })
    }
    pkg.stayOptions?.forEach(option => pushItem(option.image, 'stay', option.name))
    ;(packageGalleries[pkg.slug] || []).forEach(u => pushItem(u, 'destination', pkg.title))
    GALLERY_FALLBACKS.stay.forEach(u => pushItem(u, 'stay', `${pkg.destinationName} Stay`))
    GALLERY_FALLBACKS.activities.forEach(u => pushItem(u, 'activities', `${pkg.destinationName} Sightseeing`))
    return items
  }, [pkg])

  const bentoPhotos = useMemo(() => {
    const dest = categorizedGallery.find(i => i.category === 'destination') || categorizedGallery[0]
    const stay = categorizedGallery.find(i => i.category === 'stay' && i.url !== dest?.url)
    const act1 = categorizedGallery.find(i => i.category === 'activities' && i.url !== dest?.url)
    const others = categorizedGallery.filter(
      i => i.url !== dest?.url && i.url !== stay?.url && i.url !== act1?.url
    )
    const ordered = [dest, others[0], stay, act1, others[1]].filter(Boolean)
    while (ordered.length < 5 && categorizedGallery[ordered.length]) {
      ordered.push(categorizedGallery[ordered.length])
    }
    return ordered.slice(0, 5)
  }, [categorizedGallery])

  const filteredModalPhotos = useMemo(() => {
    if (galleryFilter === 'all') return categorizedGallery
    return categorizedGallery.filter(item => item.category === galleryFilter)
  }, [categorizedGallery, galleryFilter])

  const durationOptions = useMemo(() => {
    if (Array.isArray(pkg.durationOptions) && pkg.durationOptions.length > 0) {
      return pkg.durationOptions
    }
    return Array.from({ length: 4 }, (_, index) => ({
      days: pkg.duration + index,
      label: `${pkg.duration + index} Days / ${pkg.duration + index - 1} Nights`,
      price: Math.round(pkg.price * (1 + index * 0.14)),
      image: categorizedGallery[index]?.url || pkg.image,
      available: index === 0,
    }))
  }, [pkg, categorizedGallery])

  const stayOptions = useMemo(() => {
    if (Array.isArray(pkg.stayOptions) && pkg.stayOptions.length > 0) {
      return pkg.stayOptions
    }
    return [
      {
        name: 'Standard',
        badge: 'Value Pick',
        description: `Verified 3★ hotels / stays in ${pkg.destinationName} + private AC cab`,
        multiplier: 1,
        amenities: ['Daily Breakfast', 'Private AC Cab', 'Free Wi-Fi'],
        image: GALLERY_FALLBACKS.stay[0],
      },
      {
        name: 'Deluxe',
        badge: 'Most Popular',
        description: `4★ boutique resorts in ${pkg.destinationName} + breakfast & select dinners`,
        multiplier: pricingRules.stayMultipliers.deluxe,
        amenities: ['4★ Boutique Stay', 'Breakfast & Dinners', 'Priority Check-in'],
        image: GALLERY_FALLBACKS.stay[1],
      },
      {
        name: 'Luxury',
        badge: '5★ Signature',
        description: `5★ luxury resorts & heritage properties + private Innova Crysta`,
        multiplier: pricingRules.stayMultipliers.luxury,
        amenities: ['5★ Luxury Resort', 'All Meals Included', 'Innova Crysta Upgrade'],
        image: GALLERY_FALLBACKS.stay[2],
      },
    ]
  }, [pkg, pricingRules])

  const selectedStayOption = useMemo(
    () => stayOptions.find(opt => opt.name === variant) || stayOptions[0],
    [stayOptions, variant]
  )

  const unitPrice = useMemo(() => {
    const mult = resolveStayMultiplier(selectedStayOption, pricingRules)
    return Math.round(pkg.price * mult)
  }, [pkg.price, pricingRules, selectedStayOption])

  const oldUnitPrice = useMemo(() => {
    const mult = resolveStayMultiplier(selectedStayOption, pricingRules)
    return Math.round((pkg.oldPrice || pkg.price) * mult)
  }, [pkg.oldPrice, pkg.price, pricingRules, selectedStayOption])

  const savingsPerAdult = Math.max(0, oldUnitPrice - unitPrice)
  const discountPercent =
    oldUnitPrice > unitPrice ? Math.round(((oldUnitPrice - unitPrice) / oldUnitPrice) * 100) : 0

  const packageFare = Math.round(unitPrice * (adults + children * pricingRules.childMultiplier))
  const taxes = calculateTax(packageFare, pricingRules)
  const total = packageFare + taxes

  const richDays = useMemo(() => (Array.isArray(pkg.richItinerary) ? pkg.richItinerary : []), [pkg])
  const routeStops = useMemo(
    () => (pkg.location || '').split(/[•,→]/).map(stop => stop.trim()).filter(Boolean),
    [pkg.location]
  )

  const inclusions = useMemo(
    () =>
      pkg.inclusions?.length
        ? pkg.inclusions
        : [
            `Handpicked ${variant} accommodation in ${pkg.destinationName}`,
            'Daily breakfast & select dinners at hotel/camp',
            'Private AC cab for all airport/station transfers & sightseeing',
            'All tolls, parking, driver allowance & state permits',
            '24/7 India trip captain & WhatsApp concierge support',
          ],
    [pkg.inclusions, pkg.destinationName, variant]
  )

  const exclusions = useMemo(
    () =>
      pkg.exclusions?.length
        ? pkg.exclusions
        : [
            'Domestic flights or train tickets',
            '5% GST & applicable gateway charges',
            'Personal expenses, tips, laundry & room heaters',
            'Optional adventure activities & monument camera fees',
          ],
    [pkg.exclusions]
  )

  const knowBeforeTips = useMemo(
    () =>
      pkg.knowBeforeYouGo?.length
        ? pkg.knowBeforeYouGo
        : fallbackFaqs
            .filter(item => /customis|cancel|reschedul|flight/i.test(`${item.question} ${item.answer}`))
            .map(item => `${item.question} — ${item.answer}`),
    [pkg.knowBeforeYouGo]
  )

  const policies = useMemo(() => ({ ...DEFAULT_POLICIES, ...(pkg.policies || {}) }), [pkg.policies])

  const ratingBars = useMemo(() => {
    const counts = ratingBreakdown || {
      5: reviews.filter(r => Math.round(Number(r.rating)) === 5).length,
      4: reviews.filter(r => Math.round(Number(r.rating)) === 4).length,
      3: reviews.filter(r => Math.round(Number(r.rating)) === 3).length,
      2: reviews.filter(r => Math.round(Number(r.rating)) === 2).length,
      1: reviews.filter(r => Math.round(Number(r.rating)) === 1).length,
    }
    const totalCount = Object.values(counts).reduce((sum, v) => sum + Number(v || 0), 0) || 1
    return [5, 4, 3, 2, 1].map(star => ({
      star,
      count: Number(counts[String(star)] ?? counts[star] ?? 0),
      pct: Math.round((Number(counts[String(star)] ?? counts[star] ?? 0) / totalCount) * 100),
    }))
  }, [ratingBreakdown, reviews])

  const stayPhotos = useMemo(() => {
    const stayImgs = categorizedGallery.filter(i => i.category === 'stay').map(i => i.url)
    return stayImgs.length ? stayImgs : GALLERY_FALLBACKS.stay
  }, [categorizedGallery])

  const openModalWithCategory = (category = 'all', photoUrl = null) => {
    setGalleryFilter(category)
    if (photoUrl) {
      const idx = categorizedGallery.findIndex(item => item.url === photoUrl)
      setActivePhoto(idx >= 0 ? idx : 0)
    } else {
      setActivePhoto(0)
    }
    setShowGallery(true)
  }

  const switchTab = tabKey => {
    setActiveTab(tabKey)
    tabsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const toggleDay = index => {
    setOpenDays(curr => (curr.includes(index) ? curr.filter(i => i !== index) : [...curr, index]))
  }

  const focusSidebarForm = (prefillText = '') => {
    if (prefillText) setEnquiryMessage(prefillText)
    enquiryNameRef.current?.focus()
    enquiryNameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const submitReview = async event => {
    event.preventDefault()
    if (!pkg.id) return
    setSubmittingReview(true)
    setReviewMsg('')
    try {
      const response = await apiFetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          package_id: pkg.id,
          name: reviewForm.name,
          travelled_from: reviewForm.travelled_from,
          rating: Number(reviewForm.rating),
          comment: reviewForm.comment,
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to post review')
      setReviewForm(f => ({ ...f, comment: '' }))
      setReviewMsg('Thank you! Your review has been published.')
      loadReviewsPage(1)
    } catch (error) {
      setReviewMsg(error.message)
    } finally {
      setSubmittingReview(false)
    }
  }

  const submitPackageEnquiry = async event => {
    event.preventDefault()
    setSubmittingEnquiry(true)
    setEnquiryStatus({ type: '', message: '' })
    try {
      const response = await apiFetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...enquiryContact,
          travellers: String(adults + children),
          destination: `${pkg.title} (${variant} • ${selectedDuration}D)`,
          travel_date: date,
          message: enquiryMessage || `Interested in ${selectedDuration}D ${variant} package.`,
          mode: 'enquiry',
          type: 'Package Enquiry',
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to send enquiry')
      setEnquiryContact({ name: '', email: '', phone: '' })
      setEnquiryMessage('')
      setEnquiryStatus({
        type: 'success',
        message: 'Enquiry sent! Our India destination expert will call you shortly.',
      })
    } catch (error) {
      setEnquiryStatus({
        type: 'error',
        message: error instanceof Error ? error.message : 'Unable to send enquiry',
      })
    } finally {
      setSubmittingEnquiry(false)
    }
  }

  const proceedToCheckout = () => {
    const params = new URLSearchParams({
      date,
      adults: String(adults),
      children: String(children),
      variant,
    })
    navigate(`/checkout/${pkg.slug}?${params.toString()}`)
  }

  const [todayStr] = useState(() => new Date().toISOString().split('T')[0])

  return (
    <main className="trip-detail-page">
      <Seo title={pkg.meta_title || pkg.title} description={pkg.meta_description || pkg.short_description || pkg.overview} keywords={pkg.meta_keywords} image={pkg.og_image || pkg.image} canonical={pkg.canonical_url} indexable={pkg.is_indexable} />
      <div className="breadcrumbs-bar">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/india-tour-packages">India Packages</Link>
        {pkg.destinationSlug && (
          <>
            <span>/</span>
            <Link to={`/destination/${pkg.destinationSlug}`}>{pkg.destinationName}</Link>
          </>
        )}
        <span>/</span>
        <strong>{pkg.title}</strong>
      </div>

      {/* 5-Photo Bento Gallery with Category Tags (Thrillophilia style) */}
      <section className="trip-photo-bento" aria-label={`${pkg.title} photos`}>
        {bentoPhotos[0] && (
          <button
            type="button"
            className="trip-bento-main"
            onClick={() => openModalWithCategory('all', bentoPhotos[0].url)}
            aria-label="View main destination photo"
          >
            <img src={bentoPhotos[0].url} alt={pkg.title} />
            <span className="trip-photo-tag">Destination</span>
          </button>
        )}
        <div className="trip-bento-grid">
          {bentoPhotos.slice(1, 5).map((item, index) => {
            const labelMap = {
              destination: 'Destination',
              stay: 'Stay',
              activities: 'Activity & Sightseeing',
            }
            const tagLabel = index === 0 ? null : labelMap[item.category] || 'Destination'
            const isLastTile = index === bentoPhotos.slice(1, 5).length - 1
            return (
              <button
                type="button"
                className="trip-bento-tile"
                key={`${item.url}-${index}`}
                onClick={() => openModalWithCategory(isLastTile ? 'all' : item.category, item.url)}
                aria-label={`View ${tagLabel || 'package'} photo`}
              >
                <img src={item.url} alt={item.caption || pkg.title} />
                {tagLabel && <span className="trip-photo-tag">{tagLabel}</span>}
                {isLastTile && (
                  <span className="trip-view-all-btn">
                    ▣ View All Images ({categorizedGallery.length})
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      <div className="trip-detail-layout">
        <div className="trip-main-column">
          {/* Title, Route, Duration & Inclusions Header */}
          <section className="trip-summary" id="trip-overview">
            <div className="trip-title-row">
              <h1>{pkg.title}</h1>
              {toggleWishlist && (
                <button
                  type="button"
                  className="trip-wishlist"
                  onClick={() => toggleWishlist(pkg.slug)}
                  aria-label={wishlist.includes(pkg.slug) ? 'Remove from wishlist' : 'Save to wishlist'}
                  aria-pressed={wishlist.includes(pkg.slug)}
                >
                  {wishlist.includes(pkg.slug) ? '♥' : '♡'}
                </button>
              )}
            </div>

            <div className="trip-facts-bar">
              <span className="trip-duration-pill">{pkg.durationLabel}</span>
              <div className="trip-days-split">
                <strong>{pkg.duration}</strong>
                <span>Days in <b>{pkg.destinationName}</b></span>
              </div>
              {routeStops.length > 0 && (
                <span className="trip-route-inline">{routeStops.join(' • ')}</span>
              )}
              {pkg.badge && <span className="trip-badge">{pkg.badge}</span>}
            </div>

            <div className="trip-included-strip">
              <span>🚕 Transfer Included</span>
              <span>🏨 Stay Included</span>
              <span>☕ Breakfast Included</span>
              <span>🧭 Sightseeing Included</span>
            </div>
          </section>

          {/* Choose Trip Duration, Destination Routes & Stay Category */}
          <section className="trip-options-section" id="trip-stays">
            <h2>Choose Trip Duration</h2>
            <div className="trip-duration-options">
              {durationOptions.map((opt, index) => {
                const isSelected = selectedDuration === opt.days
                return (
                  <button
                    type="button"
                    className={isSelected ? 'trip-duration-option active' : 'trip-duration-option'}
                    key={opt.days}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedDuration(opt.days)
                      if (!opt.available) {
                        openEnquiry(`${pkg.title} • ${opt.days} Days Custom India Plan`)
                      }
                    }}
                  >
                    <span className="trip-duration-photo">
                      <img
                        src={opt.image || categorizedGallery[index]?.url || pkg.image}
                        alt={`${pkg.title} ${opt.days} days`}
                      />
                      <strong>{opt.days} days</strong>
                    </span>
                    <span className="trip-duration-copy">
                      <small>{opt.available ? 'Starting From' : 'Custom Quote'}</small>
                      <b>₹{Number(opt.price || pkg.price).toLocaleString('en-IN')}</b>
                    </span>
                  </button>
                )
              })}
            </div>

            <h3 className="trip-suboption-heading">Destination Routes</h3>
            <div className="trip-route-pills">
              <button
                type="button"
                className="trip-route-pill active"
                onClick={() => setSelectedRoute(pkg.location)}
              >
                <span className="trip-check-badge">✓</span>
                <span>{selectedRoute || routeStops.join(' → ') || pkg.destinationName}</span>
              </button>
              {routeStops.length > 2 && (
                <button
                  type="button"
                  className="trip-route-pill"
                  onClick={() => openEnquiry(`${pkg.title} • Custom Route Request`)}
                >
                  <span>Customise Stops ({routeStops[0]} ↔ {routeStops[routeStops.length - 1]})</span>
                </button>
              )}
            </div>

            <h3 className="trip-suboption-heading">Stay Category</h3>
            <div className="trip-stay-options">
              {stayOptions.map(opt => {
                const isSelected = variant === opt.name
                const tierPrice = Math.round(pkg.price * resolveStayMultiplier(opt, pricingRules))
                return (
                  <button
                    type="button"
                    className={isSelected ? 'trip-stay-option active' : 'trip-stay-option'}
                    key={opt.name}
                    onClick={() => setVariant(opt.name)}
                    aria-pressed={isSelected}
                  >
                    {isSelected && <span className="trip-check-badge">✓</span>}
                    <div className="trip-stay-option-top">
                      <strong>{opt.name}</strong>
                      {opt.badge && <small>{opt.badge}</small>}
                    </div>
                    <span>{opt.description}</span>
                    {Array.isArray(opt.amenities) && opt.amenities.length > 0 && (
                      <small>{opt.amenities.join(' • ')}</small>
                    )}
                    <b>₹{tierPrice.toLocaleString('en-IN')} / adult</b>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Trip Highlights */}
          <section className="trip-section trip-highlights-section" id="trip-highlights">
            <h2>Trip Highlights</h2>
            {pkg.overview && <p className="trip-section-intro">{pkg.overview}</p>}
            <ul className="trip-highlight-list">
              {(pkg.highlights || []).map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          {/* Sticky Interactive Tab Bar (Itinerary | Summarised View | Activities | Stay | Transfers) */}
          <div ref={tabsAnchorRef} className="trip-tabs-anchor" />
          <nav className="trip-sticky-tabs" aria-label="Package sections">
            {[
              ['itinerary', 'Itinerary'],
              ['summarised', 'Summarised View'],
              ['activities', 'Activities'],
              ['stay', 'Stay'],
              ['transfers', 'Transfers'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={activeTab === key ? 'trip-tab-btn active' : 'trip-tab-btn'}
                onClick={() => switchTab(key)}
                aria-pressed={activeTab === key}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* TAB 1: ITINERARY */}
          {activeTab === 'itinerary' && (
            <section className="trip-section trip-itinerary-tab" id="trip-itinerary">
              <div className="trip-dest-banner-card">
                <div className="trip-dest-banner-head">
                  <div>
                    <span className="trip-dest-days-num">{pkg.duration}</span>
                    <div>
                      <strong>Days in {pkg.destinationName}</strong>
                      <p>{routeStops.join(' → ')}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="trip-text-button"
                    onClick={() =>
                      setOpenDays(
                        openDays.length === richDays.length ? [] : richDays.map((_, idx) => idx)
                      )
                    }
                  >
                    {openDays.length === richDays.length ? 'Collapse all days' : 'Expand all days'}
                  </button>
                </div>

                {richDays.length > 0 && (
                  <div className="trip-itinerary-slider">
                    <img
                      src={categorizedGallery[activeDayIndex % categorizedGallery.length]?.url || pkg.image}
                      alt={richDays[activeDayIndex]?.title || pkg.title}
                    />
                    <div className="trip-slider-shade" />
                    {richDays.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="trip-slider-arrow previous"
                          onClick={() =>
                            setActiveDayIndex(i => (i - 1 + richDays.length) % richDays.length)
                          }
                          aria-label="Previous day"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          className="trip-slider-arrow next"
                          onClick={() => setActiveDayIndex(i => (i + 1) % richDays.length)}
                          aria-label="Next day"
                        >
                          ›
                        </button>
                      </>
                    )}
                    <div className="trip-slider-caption">
                      <span>DAY {richDays[activeDayIndex]?.dayNumber || activeDayIndex + 1}</span>
                      <h3>{richDays[activeDayIndex]?.title}</h3>
                      <small>
                        {activeDayIndex + 1} / {richDays.length}
                      </small>
                    </div>
                  </div>
                )}

                {categorizedGallery.length > 1 && (
                  <div className="trip-dest-thumbs">
                    {categorizedGallery.slice(0, 8).map((photo, idx) => (
                      <button
                        type="button"
                        key={photo.url}
                        className={activeDayIndex % categorizedGallery.length === idx ? 'active' : ''}
                        onClick={() => setActiveDayIndex(idx)}
                        aria-label={`Preview photo ${idx + 1}`}
                      >
                        <img src={photo.url} alt="" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {richDays.length > 0 ? (
                <div className="trip-itinerary-list">
                  {richDays.map((day, index) => {
                    const isOpen = openDays.includes(index)
                    const dayMeals = day.meals || {}
                    const showDinner = dayMeals.dinner || (variant !== 'Standard' && day.stayName)
                    return (
                      <article
                        className={isOpen ? 'trip-day-card open' : 'trip-day-card'}
                        key={`day-${day.dayNumber}-${day.title}`}
                      >
                        <button
                          type="button"
                          className="trip-day-toggle"
                          onClick={() => {
                            setActiveDayIndex(index)
                            toggleDay(index)
                          }}
                          aria-expanded={isOpen}
                        >
                          <span className="trip-day-label">DAY {day.dayNumber}</span>
                          <strong>{day.title}</strong>
                          <span className="trip-day-chevron">{isOpen ? '⌃' : '⌄'}</span>
                        </button>

                        {isOpen && (
                          <div className="trip-day-body">
                            {day.description && <p className="trip-day-desc">{day.description}</p>}

                            {day.transferSummary && (
                              <div className="trip-day-block trip-transfer-block">
                                <span className="trip-block-icon">🚕</span>
                                <div>
                                  <small>PRIVATE TRANSFER</small>
                                  <strong>{day.transferSummary}</strong>
                                </div>
                              </div>
                            )}

                            {day.stayName && (
                              <div className="trip-day-stay-card">
                                <div className="trip-day-stay-head">
                                  <div>
                                    <small>STAY AT ({variant.toUpperCase()} CATEGORY)</small>
                                    <h4>{selectedStayOption?.description || day.stayName}</h4>
                                  </div>
                                  <span className="trip-stay-rating-pill">★ {day.stayRating || '4.5/5'}</span>
                                </div>
                                <div className="trip-checkin-strip">
                                  <span>Check-in: <b>{day.stayCheckin || '1:00 PM'}</b></span>
                                  <span>Check-out: <b>{day.stayCheckout || '11:00 AM'}</b></span>
                                  <button
                                    type="button"
                                    className="trip-inline-link"
                                    onClick={() => openModalWithCategory('stay')}
                                  >
                                    View stay photos ({stayPhotos.length})
                                  </button>
                                </div>
                                <div className="trip-day-stay-mosaic">
                                  {stayPhotos.slice(0, 3).map((sImg, sIdx) => (
                                    <button
                                      type="button"
                                      key={`${sImg}-${sIdx}`}
                                      onClick={() => openModalWithCategory('stay', sImg)}
                                      aria-label="Open stay photo"
                                    >
                                      <img src={sImg} alt={`${pkg.destinationName} stay`} />
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="trip-meals-strip">
                              <span className="trip-meals-tier">{variant} Meal Plan</span>
                              <span className={dayMeals.breakfast ? 'meal-ok' : 'meal-no'}>
                                {dayMeals.breakfast ? '✓ Breakfast Included' : '× Breakfast Not Included'}
                              </span>
                              <span className={dayMeals.lunch ? 'meal-ok' : 'meal-no'}>
                                {dayMeals.lunch ? '✓ Lunch Included' : '× Lunch Not Included'}
                              </span>
                              <span className={showDinner ? 'meal-ok' : 'meal-no'}>
                                {showDinner ? '✓ Dinner Included' : '× Dinner Not Included'}
                              </span>
                            </div>

                            {day.isLeisure && (
                              <div className="trip-leisure-banner">
                                ✨ <strong>Enjoy your time at Leisure</strong> — Relax at your stay, try local Indian flavours, or ask our trip captain for optional local experiences.
                              </div>
                            )}

                            {Array.isArray(day.activities) && day.activities.length > 0 && (
                              <div className="trip-day-experiences">
                                <div className="trip-exp-head">
                                  <span>RECOMMENDED &amp; INCLUDED</span>
                                  <h4>Enrich Your Day With Experiences</h4>
                                </div>
                                <div className="trip-exp-grid">
                                  {day.activities.map((act, aIdx) => (
                                    <div className="trip-exp-card" key={`${act.title}-${aIdx}`}>
                                      <img
                                        src={act.image || categorizedGallery[(index + aIdx) % categorizedGallery.length]?.url || pkg.image}
                                        alt={act.title}
                                      />
                                      <div className="trip-exp-info">
                                        <span className={act.tag === 'Included' ? 'exp-tag included' : 'exp-tag'}>
                                          {act.tag || 'Included'}
                                        </span>
                                        <strong>{act.title}</strong>
                                        {act.duration && <small>◷ {act.duration}</small>}
                                        {act.tag !== 'Included' && (
                                          <button
                                            type="button"
                                            className="exp-add-btn"
                                            onClick={() =>
                                              focusSidebarForm(`Please add "${act.title}" on Day ${day.dayNumber}.`)
                                            }
                                          >
                                            + Add to Trip
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="trip-day-footer">
                              <button
                                type="button"
                                className="trip-collapse-circle"
                                onClick={() => toggleDay(index)}
                                aria-label={`Collapse Day ${day.dayNumber}`}
                              >
                                ⌃
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    )
                  })}
                </div>
              ) : (
                <p className="trip-empty-note">Detailed day-wise itinerary will be shared by our travel team.</p>
              )}
            </section>
          )}

          {/* TAB 2: SUMMARISED VIEW */}
          {activeTab === 'summarised' && (
            <section className="trip-section trip-summary-tab">
              <h2>Summarised Trip View ({pkg.durationLabel})</h2>
              <p className="trip-section-intro">
                At-a-glance schedule of every day, hotel stay, meal plan, and private cab transfer across {pkg.destinationName}.
              </p>
              <div className="trip-summary-table">
                {richDays.map(day => (
                  <div className="trip-summary-row" key={`sum-${day.dayNumber}`}>
                    <span className="trip-day-label">DAY {day.dayNumber}</span>
                    <div>
                      <strong>{day.title}</strong>
                      <p>{day.transferSummary || `Private cab sightseeing in ${pkg.destinationName}`}</p>
                      <div className="trip-summary-meta">
                        {day.stayName && <span>🏨 {selectedStayOption?.description || day.stayName}</span>}
                        <span>🍽 {day.meals?.breakfast ? 'Breakfast' : 'Check-in Day'}{day.meals?.dinner ? ' & Dinner' : ''}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="trip-text-button"
                      onClick={() => {
                        setActiveTab('itinerary')
                        setOpenDays([day.dayNumber - 1])
                      }}
                    >
                      View Day
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 3: ACTIVITIES */}
          {activeTab === 'activities' && (
            <section className="trip-section trip-activities-tab">
              <h2>Sightseeing &amp; Activities in {pkg.destinationName}</h2>
              <p className="trip-section-intro">
                Signature included sightseeing plus optional add-on experiences curated by TodayCabs India experts.
              </p>
              <div className="trip-exp-grid">
                {richDays
                  .flatMap(d => (d.activities || []).map(a => ({ ...a, dayNumber: d.dayNumber })))
                  .map((act, idx) => (
                    <div className="trip-exp-card" key={`${act.title}-${idx}`}>
                      <img src={act.image || pkg.image} alt={act.title} />
                      <div className="trip-exp-info">
                        <span className={act.tag === 'Included' ? 'exp-tag included' : 'exp-tag'}>
                          Day {act.dayNumber} • {act.tag || 'Included'}
                        </span>
                        <strong>{act.title}</strong>
                        {act.duration && <small>◷ {act.duration}</small>}
                      </div>
                    </div>
                  ))}
              </div>

              {destinationActivities.length > 0 && (
                <div className="trip-addon-activities">
                  <h3>Popular Bookable Experiences in {pkg.destinationName}</h3>
                  <div className="trip-addon-grid">
                    {destinationActivities.map(act => (
                      <article className="trip-addon-card" key={act.slug}>
                        <img src={act.image || pkg.image} alt={act.name} />
                        <div>
                          <strong>{act.name}</strong>
                          <p>{act.description}</p>
                          <div className="trip-addon-foot">
                            <b>₹{Number(act.price).toLocaleString('en-IN')} / person</b>
                            <Link to={`/activities/${act.slug}`}>View Experience →</Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* TAB 4: STAY */}
          {activeTab === 'stay' && (
            <section className="trip-section trip-stay-tab" id="trip-stay-gallery">
              <h2>{variant} Stay &amp; Accommodation in {pkg.destinationName}</h2>
              <p className="trip-section-intro">
                Compare verified Indian stays by category. Switch Stay Category above or below to preview your upgrade.
              </p>
              <div className="trip-stay-compare-grid">
                {stayOptions.map(opt => {
                  const isActive = opt.name === variant
                  return (
                    <article
                      key={opt.name}
                      className={isActive ? 'trip-stay-compare-card active' : 'trip-stay-compare-card'}
                    >
                      <img src={opt.image || stayPhotos[0]} alt={opt.name} />
                      <div className="trip-stay-compare-body">
                        <div className="trip-stay-option-top">
                          <strong>{opt.name} Category</strong>
                          <span>₹{Math.round(pkg.price * resolveStayMultiplier(opt, pricingRules)).toLocaleString('en-IN')}/adult</span>
                        </div>
                        <p>{opt.description}</p>
                        <ul>
                          {(opt.amenities || []).map(a => (
                            <li key={a}>✓ {a}</li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          className={isActive ? 'trip-enquiry-button' : 'trip-book-button'}
                          onClick={() => setVariant(opt.name)}
                        >
                          {isActive ? '✓ Selected Stay Tier' : `Select ${opt.name}`}
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
              <div className="trip-stay-photo-grid" style={{ marginTop: 20 }}>
                {stayPhotos.slice(0, 4).map((photo, index) => (
                  <button
                    type="button"
                    key={`${photo}-stay-${index}`}
                    onClick={() => openModalWithCategory('stay', photo)}
                    aria-label={`View stay photo ${index + 1}`}
                  >
                    <img src={photo} alt="" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* TAB 5: TRANSFERS */}
          {activeTab === 'transfers' && (
            <section className="trip-section trip-transfers-tab" id="trip-transfers">
              <h2>Transfers &amp; Private Cab Plan</h2>
              <p className="trip-section-intro">
                {pkg.transfersInfo?.summary ||
                  `Private AC cab transfers for arrival, departure and sightseeing across ${pkg.destinationName}.`}
              </p>
              <div className="trip-transfer-meta-grid">
                <div>
                  <small>PICKUP HUB</small>
                  <strong>{pkg.transfersInfo?.pickup || `${pkg.destinationName} Airport / Railway Station`}</strong>
                </div>
                <div>
                  <small>DROP HUB</small>
                  <strong>{pkg.transfersInfo?.drop || `${pkg.destinationName} Airport / Railway Station`}</strong>
                </div>
                <div>
                  <small>VEHICLE TYPE</small>
                  <strong>{pkg.transfersInfo?.vehicle || 'Private AC Sedan / Innova Crysta'}</strong>
                </div>
                {[
                  ['AIRPORT TRANSFERS', pkg.transfersInfo?.airport_transfer],
                  ['RAILWAY TRANSFERS', pkg.transfersInfo?.railway_transfer],
                  ['LOCAL SIGHTSEEING', pkg.transfersInfo?.local_sightseeing],
                  ['PRIVATE CAB', pkg.transfersInfo?.private_cab],
                  ['SHARED TRANSFERS', pkg.transfersInfo?.shared_transfer],
                ].filter(([, value]) => value).map(([label, value]) => (
                  <div key={label}>
                    <small>{label}</small>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="trip-transfer-route">
                {routeStops.map((stop, index) => (
                  <span key={`${stop}-transfer-${index}`}>
                    {index > 0 && <b>→</b>}
                    {stop}
                  </span>
                ))}
              </div>
              {Array.isArray(pkg.transfersInfo?.notes) && (
                <ul className="trip-transfer-notes">
                  {pkg.transfersInfo.notes.map(note => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* End Of Trip Decorative Divider */}
          <div className="trip-end-marker">
            <span />
            <strong>End Of Trip</strong>
            <span />
          </div>

          {/* What's Inside the Package? (Inclusions & Exclusions) */}
          <section className="trip-section trip-inside-card" id="trip-inclusions">
            <h2>What&apos;s inside the package?</h2>
            <div className="trip-inclusion-grid">
              <div>
                <h3>Inclusions</h3>
                <ul>
                  {inclusions.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Exclusions</h3>
                <ul className="trip-exclusions">
                  {exclusions.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Know Before You Go */}
          <section className="trip-section trip-know-before">
            <details>
              <summary>Know Before You Go</summary>
              <ul className="trip-bullet-tips">
                {knowBeforeTips.map(tip => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </details>
          </section>

          {/* Bigger Group Orange Banner */}
          <section className="trip-group-banner">
            <div>
              <h2>Bigger Group? Get special offers up to 50% Off!</h2>
              <p>We create unforgettable India adventures, customised for your family, friends or corporate group.</p>
            </div>
            <button type="button" onClick={() => openEnquiry(`${pkg.title} • Group Quote`)}>
              Get A Callback
            </button>
          </section>

          {/* Dark Festive Sale Countdown Banner */}
          <section className="trip-festive-deal-banner">
            <div className="trip-festive-left">
              <div className="trip-festive-save">
                <small>Up to</small>
                <strong>₹{(savingsPerAdult > 0 ? savingsPerAdult : 8000).toLocaleString('en-IN')} OFF</strong>
                <span>on selected India trips</span>
              </div>
              <div className="trip-festive-copy">
                <span className="festive-pill">FESTIVE SALE!</span>
                <p>Connect with our India destination experts to unlock exclusive early-bird discounts</p>
              </div>
            </div>
            <div className="trip-festive-right">
              <small>Hurry up — Sale ends in!</small>
              <div className="trip-flip-clock" aria-label="Sale countdown">
                <div><b>{countdown.days}</b><span>Days</span></div>
                <i>:</i>
                <div><b>{countdown.hours}</b><span>Hours</span></div>
                <i>:</i>
                <div><b>{countdown.minutes}</b><span>Minutes</span></div>
                <i>:</i>
                <div><b>{countdown.seconds}</b><span>Seconds</span></div>
              </div>
              <button type="button" onClick={() => openEnquiry(`${pkg.title} • Festive Sale Deal`)}>
                Know more about the Deal
              </button>
            </div>
          </section>

          {/* Reviews Section (Rating Arch + Orange Bars + Popular Reviews + Recent Reviews) */}
          <section className="trip-section" id="trip-reviews">
            <h2>Reviews ({reviewMeta.total || pkg.reviews})</h2>
            <div className="trip-review-overview-card">
              <div className="trip-review-arch">
                <div className="trip-arch-stars">★ ★ ★ ★ ★</div>
                <strong>{pkg.rating}</strong>
                <span>Verified India Travellers</span>
              </div>
              <div className="trip-rating-breakdown">
                {ratingBars.map(({ star, count, pct }) => (
                  <div className="trip-rating-row" key={star}>
                    <span>{star} ★</span>
                    <div><i style={{ width: `${pct}%` }} /></div>
                    <small>{count}</small>
                  </div>
                ))}
              </div>
            </div>

            {popularReviews.length > 0 && (
              <div className="trip-popular-reviews-band">
                <div className="trip-reviews-band-head">
                  <h3>Popular Reviews</h3>
                  <p>Ratings and stories shared by verified TodayCabs India travellers</p>
                </div>
                <div className="trip-review-cards">
                  {popularReviews.map(rev => (
                    <article className="review-card-rich" key={`pop-${rev.id}`}>
                      <div className="review-card-top">
                        <div className="review-avatar">
                          {(rev.name || 'T').slice(0, 1).toUpperCase()}
                        </div>
                        <div className="review-author-meta">
                          <strong>{rev.name}</strong>
                          <small>
                            Reviewed: {rev.created_at ? String(rev.created_at).slice(0, 10) : 'Recently'}
                          </small>
                        </div>
                        <span className="review-green-score">★ {Number(rev.rating).toFixed(1)}/5</span>
                      </div>
                      <div className="review-booking-meta">
                        <span>Booked: <b>{pkg.title}</b></span>
                        {rev.travelled_from && (
                          <span>Travelled From: <b>{rev.travelled_from}</b></span>
                        )}
                      </div>
                      <p>{rev.comment}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {reviews.length > 0 && (
              <div className="trip-recent-reviews">
                <div className="trip-reviews-band-head">
                  <h3>Recent Reviews</h3>
                  <p>Latest feedback from travellers who booked their India trips with us</p>
                </div>
                <div className="trip-review-cards">
                  {reviews.map(rev => (
                    <article className="review-card-rich" key={`rec-${rev.id}`}>
                      <div className="review-card-top">
                        <div className="review-avatar">
                          {(rev.name || 'T').slice(0, 1).toUpperCase()}
                        </div>
                        <div className="review-author-meta">
                          <strong>{rev.name}</strong>
                          <small>
                            Reviewed: {rev.created_at ? String(rev.created_at).slice(0, 10) : 'Recently'}
                          </small>
                        </div>
                        <span className="review-green-score">★ {Number(rev.rating).toFixed(1)}/5</span>
                      </div>
                      {rev.travelled_from && (
                        <div className="review-booking-meta">
                          <span>Travelled From: <b>{rev.travelled_from}</b></span>
                        </div>
                      )}
                      <p>{rev.comment}</p>
                    </article>
                  ))}
                </div>
                <Pagination
                  currentPage={reviewMeta.current_page}
                  lastPage={reviewMeta.last_page}
                  total={reviewMeta.total}
                  perPage={reviewMeta.per_page}
                  onPageChange={loadReviewsPage}
                  itemLabel="reviews"
                />
              </div>
            )}

            <form className="write-review-form" onSubmit={submitReview}>
              <h3>Write a review</h3>
              {reviewMsg && <p className="review-feedback">{reviewMsg}</p>}
              <div className="review-form-row three-col">
                <label>
                  Your name
                  <input
                    required
                    value={reviewForm.name}
                    onChange={e => setReviewForm({ ...reviewForm, name: e.target.value })}
                    placeholder="Enter your name"
                  />
                </label>
                <label>
                  Travelled From (City)
                  <input
                    value={reviewForm.travelled_from}
                    onChange={e => setReviewForm({ ...reviewForm, travelled_from: e.target.value })}
                    placeholder="e.g. Mumbai, Delhi, Bengaluru"
                  />
                </label>
                <label>
                  Rating
                  <select
                    value={reviewForm.rating}
                    onChange={e => setReviewForm({ ...reviewForm, rating: e.target.value })}
                  >
                    <option value="5">5 ★ — Excellent</option>
                    <option value="4.5">4.5 ★ — Very Good</option>
                    <option value="4">4 ★ — Good</option>
                    <option value="3">3 ★ — Average</option>
                  </select>
                </label>
              </div>
              <label>
                Your experience
                <textarea
                  required
                  rows={3}
                  value={reviewForm.comment}
                  onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Share how your India trip went..."
                />
              </label>
              <button type="submit" disabled={submittingReview}>
                {submittingReview ? 'Submitting...' : 'Post review'}
              </button>
            </form>
          </section>

          {/* 4-Column Trust Badges */}
          <section className="trip-trust-strip-rich">
            <article>
              <span className="trust-blob">🛡</span>
              <strong>50,000+</strong>
              <span>Happy India travellers across 28 states</span>
            </article>
            <article>
              <span className="trust-blob">★</span>
              <strong>4.8 / 5</strong>
              <span>Verified guest rating on Google &amp; TodayCabs</span>
            </article>
            <article>
              <span className="trust-blob">🇮🇳</span>
              <strong>100% India</strong>
              <span>Curated domestic itineraries &amp; verified cabs</span>
            </article>
            <article>
              <span className="trust-blob">📞</span>
              <strong>24/7 Support</strong>
              <span>Dedicated India trip captain assistance</span>
            </article>
          </section>

          {/* More on Destination Tourism */}
          <section className="trip-policy-list">
            <details open>
              <summary>More On {pkg.destinationName} Tourism</summary>
              <div className="trip-tourism-copy">
                <p>
                  {pkg.tourismInfo ||
                    `Explore curated ${pkg.destinationName} tour packages with verified stays, private AC cabs, and transparent INR pricing.`}
                </p>
                {pkg.destinationSlug && (
                  <div className="trip-more-links">
                    <Link to={`/destination/${pkg.destinationSlug}`}>{pkg.destinationName} Tour Packages</Link>
                    <Link to={`/activities?destination=${pkg.destinationSlug}`}>Things to do in {pkg.destinationName}</Link>
                    <Link to="/india-tour-packages">All India Holidays</Link>
                  </div>
                )}
              </div>
            </details>

            <details>
              <summary>Confirmation Policy</summary>
              <ul>
                {policies.confirmation.map(line => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </details>

            <details>
              <summary>Refund Policy</summary>
              <ul>
                {policies.refund.map(line => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </details>

            <details open>
              <summary>Cancellation Policy</summary>
              <ul>
                {policies.cancellation.map(line => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </details>

            <details open>
              <summary>Payment Policy</summary>
              <ul>
                {policies.payment.map(line => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </details>

            {[
              ['Child Policy', policies.child],
              ['Modification Policy', policies.modification],
              ['General Booking Conditions', policies.conditions],
            ].filter(([, lines]) => Array.isArray(lines) && lines.length > 0).map(([title, lines]) => (
              <details key={title}>
                <summary>{title}</summary>
                <ul>
                  {lines.map(line => <li key={line}>{line}</li>)}
                </ul>
              </details>
            ))}

            {[
              ['Child Policy', policies.child],
              ['Modification Policy', policies.modification],
              ['General Booking Conditions', policies.conditions],
            ].filter(([, lines]) => Array.isArray(lines) && lines.length > 0).map(([title, lines]) => (
              <details key={title}>
                <summary>{title}</summary>
                <ul>
                  {lines.map(line => <li key={line}>{line}</li>)}
                </ul>
              </details>
            ))}
          </section>
        </div>

        {/* RIGHT STICKY SIDEBAR (Price + Festive Sale + Quick Enquiry Form + Checkout) */}
        <aside className="trip-booking-card">
          <div className="trip-booking-title">
            <div>
              <p>Starting from</p>
              <div className="trip-booking-price">
                <strong>₹{unitPrice.toLocaleString('en-IN')}</strong>
                <small>/ adult</small>
              </div>
              {savingsPerAdult > 0 && (
                <div className="trip-old-price-inline">
                  <del>₹{oldUnitPrice.toLocaleString('en-IN')}</del>
                  <span>{discountPercent}% OFF</span>
                </div>
              )}
            </div>
            <div className="trip-sidebar-rating">
              <span>★ {pkg.rating}</span>
              <small>({reviewMeta.total || pkg.reviews})</small>
            </div>
          </div>

          <div className="trip-sidebar-sale-pill">
            <span>⚡ FESTIVE SALE!</span>
            {savingsPerAdult > 0 && (
              <b>SAVE ₹{savingsPerAdult.toLocaleString('en-IN')}</b>
            )}
          </div>

          <button
            type="button"
            className="trip-enquiry-cta-top"
            onClick={() => focusSidebarForm()}
          >
            Send Enquiry
          </button>

          <p className="trip-booking-package-title">
            {pkg.title} <small>({variant} • {selectedDuration}D)</small>
          </p>

          {departures.length > 0 && (
            <div className="departure-chips">
              <span>Upcoming group dates:</span>
              <div>
                {departures.slice(0, 4).map(dep => (
                  <button
                    key={dep.id}
                    type="button"
                    className={date === dep.departure_date ? 'dep-chip active' : 'dep-chip'}
                    onClick={() => setDate(dep.departure_date)}
                  >
                    {String(dep.departure_date).slice(0, 10)} · {dep.available_seats} seats left
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={submitPackageEnquiry}>
            <label>
              Full Name *
              <input
                ref={enquiryNameRef}
                required
                maxLength={100}
                autoComplete="name"
                value={enquiryContact.name}
                onChange={e => setEnquiryContact({ ...enquiryContact, name: e.target.value })}
                placeholder="Enter your full name"
              />
            </label>
            <label>
              Email *
              <input
                required
                type="email"
                maxLength={150}
                autoComplete="email"
                value={enquiryContact.email}
                onChange={e => setEnquiryContact({ ...enquiryContact, email: e.target.value })}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Your Phone (+91) *
              <input
                required
                type="tel"
                maxLength={20}
                autoComplete="tel"
                value={enquiryContact.phone}
                onChange={e => setEnquiryContact({ ...enquiryContact, phone: e.target.value })}
                placeholder="+91 98765 43210"
              />
            </label>
            <label>
              Travel Date *
              <input required type="date" min={todayStr} value={date} onChange={e => setDate(e.target.value)} />
            </label>
            <div className="traveller-inputs">
              <label>
                Adults
                <select value={adults} onChange={e => setAdults(Number(e.target.value))}>
                  {[1, 2, 3, 4, 5, 6, 8, 10].map(n => (
                    <option key={n} value={n}>{n} Adults</option>
                  ))}
                </select>
              </label>
              <label>
                Children
                <select value={children} onChange={e => setChildren(Number(e.target.value))}>
                  {[0, 1, 2, 3, 4].map(n => (
                    <option key={n} value={n}>{n} Children</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Message
              <textarea
                rows={2}
                maxLength={2000}
                value={enquiryMessage}
                onChange={e => setEnquiryMessage(e.target.value)}
                placeholder="Any hotel or cab preference?"
              />
            </label>

            <div className="trip-fare-breakdown">
              <div>
                <span>Package ({adults} adults{children ? `, ${children} children` : ''})</span>
                <strong>₹{packageFare.toLocaleString('en-IN')}</strong>
              </div>
              <div>
                <span>GST &amp; taxes ({pricingRules.taxPercent}%)</span>
                <strong>₹{taxes.toLocaleString('en-IN')}</strong>
              </div>
              <div className="trip-fare-total">
                <span>Total Payable</span>
                <strong>₹{total.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            {enquiryStatus.message && (
              <p className={`trip-enquiry-status ${enquiryStatus.type}`} role="status">
                {enquiryStatus.message}
              </p>
            )}

            <button type="submit" className="trip-enquiry-button" disabled={submittingEnquiry}>
              {submittingEnquiry ? 'Sending...' : 'Send Enquiry'}
            </button>
          </form>

          <button type="button" className="trip-book-button" onClick={proceedToCheckout}>
            Continue to Instant Booking →
          </button>

          {toggleWishlist && (
            <button
              type="button"
              className="trip-save-button"
              onClick={() => toggleWishlist(pkg.slug)}
            >
              {wishlist.includes(pkg.slug) ? '♥ Saved in Wishlist' : '♡ Save to Wishlist'}
            </button>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <section className="section trip-related-section">
          <div className="section-heading">
            <div>
              <p className="kicker">YOU MAY ALSO LIKE</p>
              <h2>More curated India packages</h2>
            </div>
            <Link className="view-all" to="/india-tour-packages">View all →</Link>
          </div>
          <div className="package-grid showcase-package-grid">
            {related.map(item => (
              <PackageCard
                key={item.slug}
                pkg={item}
                wishlist={wishlist}
                toggleWishlist={toggleWishlist}
                variant="showcase"
                onRequestCallback={title => openEnquiry(title)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Categorized Full-Screen Photo Gallery Modal (Thrillophilia style) */}
      {showGallery && (
        <div
          className="trip-gallery-modal-rich"
          role="dialog"
          aria-modal="true"
          aria-label={`${pkg.title} photo gallery`}
        >
          <div className="trip-gallery-topbar">
            <button
              type="button"
              className="trip-gallery-back"
              onClick={() => setShowGallery(false)}
            >
              ← Back
            </button>
            <div className="trip-gallery-filter-tabs">
              {[
                ['all', `All Images (${categorizedGallery.length})`],
                ['destination', `Destination (${categorizedGallery.filter(i => i.category === 'destination').length})`],
                ['activities', `Activities (${categorizedGallery.filter(i => i.category === 'activities').length})`],
                ['stay', `Stay (${categorizedGallery.filter(i => i.category === 'stay').length})`],
              ].map(([cat, label]) => (
                <button
                  key={cat}
                  type="button"
                  className={galleryFilter === cat ? 'active' : ''}
                  onClick={() => {
                    setGalleryFilter(cat)
                    setActivePhoto(0)
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="trip-gallery-close-inline"
              onClick={() => setShowGallery(false)}
              aria-label="Close gallery"
            >
              ×
            </button>
          </div>

          <div className="trip-gallery-content">
            {filteredModalPhotos[activePhoto] && (
              <div className="trip-gallery-spotlight">
                <img
                  src={filteredModalPhotos[activePhoto].url}
                  alt={filteredModalPhotos[activePhoto].caption || pkg.title}
                />
                {filteredModalPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="trip-gallery-arrow previous"
                      onClick={() =>
                        setActivePhoto(
                          i => (i - 1 + filteredModalPhotos.length) % filteredModalPhotos.length
                        )
                      }
                      aria-label="Previous photo"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="trip-gallery-arrow next"
                      onClick={() => setActivePhoto(i => (i + 1) % filteredModalPhotos.length)}
                      aria-label="Next photo"
                    >
                      ›
                    </button>
                  </>
                )}
                <p>
                  {filteredModalPhotos[activePhoto].caption} • {activePhoto + 1} / {filteredModalPhotos.length}
                </p>
              </div>
            )}

            <div className="trip-gallery-grid-thumbs">
              {filteredModalPhotos.map((item, idx) => (
                <button
                  type="button"
                  key={`${item.url}-${idx}`}
                  className={activePhoto === idx ? 'active' : ''}
                  onClick={() => setActivePhoto(idx)}
                >
                  <img src={item.url} alt={item.caption || pkg.title} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
