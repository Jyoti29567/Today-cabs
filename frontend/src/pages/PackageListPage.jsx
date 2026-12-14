import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import PackageCard from '../components/PackageCard'
import Pagination from '../components/Pagination'
import { SkeletonCards } from '../components/Skeleton'
import { destinations as fallbackDestinations, packages as fallbackPackages } from '../data/travelData'
import { normalizePackage } from '../utils/formatters'
import Icon from '../components/Icon'
import { apiFetch } from '../utils/api'

const PER_PAGE = 6

const routeHeadings = {
  packages: 'All India Holiday Packages',
  'india-tour-packages': 'India Tour Packages',
  'honeymoon-packages': 'India Honeymoon Packages',
  'weekend-getaways': 'Weekend Getaways in India',
  'family-holidays': 'Family Holidays in India',
  'group-tours': 'India Group Tours & Expeditions',
  deals: 'Festive Deals & Offers',
  wishlist: 'My Saved Wishlist',
}

export default function PackageListPage({ wishlist = [], toggleWishlist, openEnquiry }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { slug: paramSlug } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()

  const pathTail = location.pathname.split('/').filter(Boolean).pop() || 'packages'
  const isWishlist = location.pathname === '/wishlist'
  const routeCategory = paramSlug || (pathTail !== 'packages' && pathTail !== 'india-tour-packages' ? pathTail : '')

  const page = Math.max(1, Number(searchParams.get('page') || 1))
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular')
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get('max_price') || 60000))
  const [duration, setDuration] = useState(searchParams.get('duration') || '')
  const [minRating, setMinRating] = useState(searchParams.get('min_rating') || '')
  const [selectedDest, setSelectedDest] = useState(searchParams.get('destination') || '')
  const [selectedCat, setSelectedCat] = useState(routeCategory || searchParams.get('category') || '')

  const [destinations, setDestinations] = useState(fallbackDestinations)
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: PER_PAGE })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setSelectedCat(routeCategory || '')
  }, [routeCategory])

  useEffect(() => {
    apiFetch('/api/destinations?region=India')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (data.data?.length) setDestinations(data.data)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)

    if (isWishlist) {
      if (!wishlist.length) {
        setItems([])
        setMeta({ current_page: 1, last_page: 1, total: 0, per_page: PER_PAGE })
        setLoading(false)
        return
      }
      const query = new URLSearchParams({
        slugs: wishlist.join(','),
        per_page: String(PER_PAGE),
        page: String(page),
        max_price: String(maxPrice),
        sort,
      })
      if (duration) query.set('duration', duration)
      if (minRating) query.set('min_rating', minRating)
      if (selectedDest) query.set('destination', selectedDest)

      apiFetch(`/api/packages?${query.toString()}`)
        .then(r => (r.ok ? r.json() : Promise.reject()))
        .then(data => {
          if (!active) return
          setItems((data.data || []).map(normalizePackage))
          setMeta({
            current_page: data.current_page || 1,
            last_page: data.last_page || 1,
            total: data.total || 0,
            per_page: data.per_page || PER_PAGE,
          })
          setLoading(false)
        })
        .catch(() => {
          if (!active) return
          const local = fallbackPackages.filter(p => wishlist.includes(p.slug))
          setItems(local)
          setMeta({ current_page: 1, last_page: 1, total: local.length, per_page: PER_PAGE })
          setLoading(false)
        })
      return () => { active = false }
    }

    const query = new URLSearchParams({
      region: 'India',
      per_page: String(PER_PAGE),
      page: String(page),
      max_price: String(maxPrice),
      sort,
    })
    if (selectedCat) query.set('category', selectedCat)
    if (selectedDest) query.set('destination', selectedDest)
    if (duration) query.set('duration', duration)
    if (minRating) query.set('min_rating', minRating)

    apiFetch(`/api/packages?${query.toString()}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (!active) return
        setItems((data.data || []).map(normalizePackage))
        setMeta({
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          total: data.total || 0,
          per_page: data.per_page || PER_PAGE,
        })
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        const filtered = fallbackPackages.filter(p => p.price <= maxPrice)
        setItems(filtered)
        setMeta({ current_page: 1, last_page: 1, total: filtered.length, per_page: PER_PAGE })
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [isWishlist, wishlist, page, maxPrice, sort, duration, minRating, selectedDest, selectedCat])

  const updatePage = nextPage => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(nextPage))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetToPageOne = fn => val => {
    fn(val)
    if (page !== 1) {
      const next = new URLSearchParams(searchParams)
      next.set('page', '1')
      setSearchParams(next)
    }
  }

  const resetFilters = () => {
    setMaxPrice(60000)
    setDuration('')
    setMinRating('')
    setSelectedDest('')
    setSelectedCat(routeCategory || '')
    setSort('popular')
    setSearchParams({ page: '1' })
  }

  const heading = useMemo(() => {
    if (routeHeadings[pathTail]) return routeHeadings[pathTail]
    if (paramSlug) return `${paramSlug.replaceAll('-', ' ').replace(/\b\w/g, l => l.toUpperCase())} Packages`
    return 'India Tour Packages'
  }, [pathTail, paramSlug])

  return (
    <main className="list-page">
      <div className="page-heading">
        {isWishlist && (
          <button type="button" className="listing-back-button" onClick={() => navigate(-1)}>
            <Icon name="chevronLeft" size={16} /> Back
          </button>
        )}
        <p className="kicker">100% DOMESTIC INDIA HOLIDAYS</p>
        <h1>{heading}</h1>
        <p className="page-heading-copy">Compare handpicked India holidays, flexible durations and verified local experiences.</p>
      </div>

      <div className="listing-layout">
        <aside className="filters">
          <div className="filters-head">
            <h3>Filters</h3>
            <button type="button" className="reset-filters-btn" onClick={resetFilters}>Reset</button>
          </div>
          <label>
            Indian Destination
            <select value={selectedDest} onChange={e => resetToPageOne(setSelectedDest)(e.target.value)}>
              <option value="">All India destinations</option>
              {destinations.map(d => (
                <option key={d.slug} value={d.slug}>{d.name}</option>
              ))}
            </select>
          </label>
          {!isWishlist && (
            <label>
              Theme / Category
              <select value={selectedCat} onChange={e => resetToPageOne(setSelectedCat)(e.target.value)}>
                <option value="">All themes</option>
                <option value="honeymoon">Honeymoon</option>
                <option value="adventure">Adventure</option>
                <option value="family">Family</option>
                <option value="weekend">Weekend Getaways</option>
                <option value="beaches">Beaches</option>
                <option value="heritage">Heritage</option>
                <option value="wildlife">Wildlife</option>
                <option value="pilgrimage">Pilgrimage</option>
                <option value="group-tours">Group Tours</option>
                <option value="deals">Deals &amp; Discounts</option>
              </select>
            </label>
          )}
          <label>
            Max price: ₹{maxPrice.toLocaleString('en-IN')}
            <input
              type="range"
              min="10000"
              max="60000"
              step="2500"
              value={maxPrice}
              onChange={e => resetToPageOne(setMaxPrice)(Number(e.target.value))}
            />
          </label>
          <label>
            Duration
            <select value={duration} onChange={e => resetToPageOne(setDuration)(e.target.value)}>
              <option value="">Any duration</option>
              <option value="short">1–4 days (Weekend)</option>
              <option value="medium">5–7 days</option>
              <option value="long">8+ days (Expedition)</option>
            </select>
          </label>
          <label>
            Rating
            <select value={minRating} onChange={e => resetToPageOne(setMinRating)(e.target.value)}>
              <option value="">All ratings</option>
              <option value="4.5">4.5 &amp; above</option>
              <option value="4.8">4.8 &amp; above</option>
            </select>
          </label>
        </aside>

        <section>
          <div className="sort-bar">
            <span>{loading ? 'Preparing packages...' : `${meta.total} curated India packages`}</span>
            <label>
              Sort by{' '}
              <select value={sort} onChange={e => resetToPageOne(setSort)(e.target.value)}>
                <option value="popular">Popularity</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="duration">Duration: Short to Long</option>
              </select>
            </label>
          </div>

          {loading ? (
            <SkeletonCards count={6} className="package-grid list-grid" />
          ) : items.length === 0 ? (
            <div className="empty-listing-card">
              <h3>{isWishlist ? 'Your wishlist is empty' : 'No packages match your filters'}</h3>
              <p>
                {isWishlist
                  ? 'Tap the heart icon on any Indian holiday package to save it here for quick comparison.'
                  : 'Try adjusting your destination, budget, or duration filters to explore more India packages.'}
              </p>
              {isWishlist ? (
                <Link className="generic-action" to="/india-tour-packages">Explore India Packages</Link>
              ) : (
                <button type="button" className="generic-action" onClick={resetFilters}>Clear all filters</button>
              )}
            </div>
          ) : (
            <div className="package-grid list-grid">
              {items.map(pkg => (
                <PackageCard
                  key={pkg.slug}
                  pkg={pkg}
                  wishlist={wishlist}
                  toggleWishlist={toggleWishlist}
                  onRequestCallback={title => openEnquiry && openEnquiry(title)}
                />
              ))}
            </div>
          )}

          <Pagination
            currentPage={meta.current_page}
            lastPage={meta.last_page}
            total={meta.total}
            perPage={meta.per_page}
            onPageChange={updatePage}
            itemLabel="packages"
          />
        </section>
      </div>
    </main>
  )
}
