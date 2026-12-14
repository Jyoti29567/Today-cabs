import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { destinations as fallbackDestinations, packages as fallbackPackages } from '../data/travelData'
import PackageCard from '../components/PackageCard'
import Pagination from '../components/Pagination'
import { SkeletonCards } from '../components/Skeleton'
import { normalizeActivity, normalizePackage } from '../utils/formatters'
import { apiFetch } from '../utils/api'

const PER_PAGE = 6

export default function SearchPage({ wishlist, toggleWishlist, openEnquiry }) {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page') || 1))
  const [activeTab, setActiveTab] = useState(params.get('type') === 'activities' ? 'activities' : 'packages')
  const [query, setQuery] = useState(params.get('q') || '')
  const [sort, setSort] = useState(params.get('sort') || 'popular')
  const [maxPrice, setMaxPrice] = useState(Number(params.get('max_price') || 60000))
  const [duration, setDuration] = useState(params.get('duration') || '')
  const [category, setCategory] = useState(params.get('category') || '')
  const [destination, setDestination] = useState(params.get('destination') || '')

  const [destinations, setDestinations] = useState(fallbackDestinations)
  const [results, setResults] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: PER_PAGE })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setQuery(params.get('q') || '')
  }, [params])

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

    const apiParams = new URLSearchParams({
      per_page: String(PER_PAGE),
      page: String(page),
      sort,
    })
    if (query.trim()) apiParams.set('q', query.trim())
    if (destination) apiParams.set('destination', destination)

    if (activeTab === 'activities') {
      apiParams.set('max_price', String(Math.min(maxPrice, 15000)))
      apiFetch(`/api/activities?${apiParams.toString()}`)
        .then(r => (r.ok ? r.json() : Promise.reject()))
        .then(data => {
          if (!active) return
          setResults((data.data || []).map(normalizeActivity))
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
          setResults([])
          setLoading(false)
        })
    } else {
      apiParams.set('max_price', String(maxPrice))
      if (duration) apiParams.set('duration', duration)
      if (category) apiParams.set('category', category)
      apiFetch(`/api/packages?${apiParams.toString()}`)
        .then(r => (r.ok ? r.json() : Promise.reject()))
        .then(data => {
          if (!active) return
          setResults((data.data || []).map(normalizePackage))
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
          setResults(fallbackPackages)
          setMeta({ current_page: 1, last_page: 1, total: fallbackPackages.length, per_page: PER_PAGE })
          setLoading(false)
        })
    }

    return () => { active = false }
  }, [activeTab, query, maxPrice, duration, category, destination, sort, page])

  const updateParams = (updates, resetPage = false) => {
    const next = new URLSearchParams(params)
    Object.entries(updates).forEach(([k, v]) => {
      if (v) next.set(k, String(v))
      else next.delete(k)
    })
    if (resetPage) next.set('page', '1')
    setParams(next)
  }

  const handleSearchSubmit = event => {
    event.preventDefault()
    updateParams({ q: query }, true)
  }

  const resetAll = () => {
    setQuery('')
    setMaxPrice(60000)
    setDuration('')
    setCategory('')
    setDestination('')
    setSort('popular')
    setParams({ page: '1', type: activeTab })
  }

  return (
    <main className="list-page">
      <div className="search-results-header">
        <p className="kicker">SEARCH INDIA HOLIDAYS &amp; ACTIVITIES</p>
        <h1>{query ? `Results for "${query}"` : 'Explore all India packages & activities'}</h1>
        <div className="activities-top-tabs">
          <button
            type="button"
            className={activeTab === 'packages' ? 'active-tab-pill' : 'tab-pill-link'}
            onClick={() => { setActiveTab('packages'); updateParams({ type: 'packages' }, true) }}
          >
            Holiday Packages
          </button>
          <button
            type="button"
            className={activeTab === 'activities' ? 'active-tab-pill' : 'tab-pill-link'}
            onClick={() => { setActiveTab('activities'); updateParams({ type: 'activities' }, true) }}
          >
            Activities &amp; Things to Do
          </button>
        </div>
        <form className="result-search" onSubmit={handleSearchSubmit}>
          <input
            value={query}
            onChange={e => updateParams({ q: e.target.value }, true)}
            placeholder="Search Kashmir, Ladakh, Goa, rafting, scuba..."
          />
          <button type="submit">Search</button>
        </form>
      </div>

      <div className="listing-layout">
        <aside className="filters">
          <div className="filters-head">
            <h3>Filters</h3>
            <button type="button" className="reset-filters-btn" onClick={resetAll}>Reset</button>
          </div>
          <label>
            Indian Destination
            <select value={destination} onChange={e => { setDestination(e.target.value); updateParams({ destination: e.target.value }, true) }}>
              <option value="">All India</option>
              {destinations.map(d => (
                <option key={d.slug} value={d.slug}>{d.name}</option>
              ))}
            </select>
          </label>
          <label>
            Budget: ₹{maxPrice.toLocaleString('en-IN')}
            <input
              type="range"
              min={activeTab === 'activities' ? '1000' : '10000'}
              max={activeTab === 'activities' ? '15000' : '60000'}
              step={activeTab === 'activities' ? '500' : '2500'}
              value={maxPrice}
              onChange={e => { setMaxPrice(Number(e.target.value)); updateParams({ max_price: e.target.value }, true) }}
            />
          </label>
          {activeTab === 'packages' && (
            <>
              <label>
                Duration
                <select value={duration} onChange={e => { setDuration(e.target.value); updateParams({ duration: e.target.value }, true) }}>
                  <option value="">Any duration</option>
                  <option value="short">1–4 days</option>
                  <option value="medium">5–7 days</option>
                  <option value="long">8+ days</option>
                </select>
              </label>
              <label>
                Category
                <select value={category} onChange={e => { setCategory(e.target.value); updateParams({ category: e.target.value }, true) }}>
                  <option value="">All categories</option>
                  <option value="beaches">Beaches</option>
                  <option value="adventure">Adventure</option>
                  <option value="honeymoon">Honeymoon</option>
                  <option value="family">Family</option>
                  <option value="heritage">Heritage</option>
                  <option value="wildlife">Wildlife</option>
                  <option value="pilgrimage">Pilgrimage</option>
                  <option value="weekend">Weekend Getaways</option>
                </select>
              </label>
            </>
          )}
        </aside>

        <section>
          <div className="sort-bar">
            <span>{loading ? 'Searching...' : `${meta.total} ${activeTab} found`}</span>
            <label>
              Sort by{' '}
              <select value={sort} onChange={e => { setSort(e.target.value); updateParams({ sort: e.target.value }, true) }}>
                <option value="popular">Popularity</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                {activeTab === 'packages' && <option value="rating">Rating</option>}
              </select>
            </label>
          </div>

          {loading ? (
            <SkeletonCards count={6} className={activeTab === 'activities' ? 'activity-grid activity-list-grid' : 'package-grid list-grid'} />
          ) : results.length === 0 ? (
            <div className="empty-listing-card">
              <h3>No {activeTab} found</h3>
              <p>Try clearing filters or searching another Indian destination like Kashmir, Ladakh, Goa, or Kerala.</p>
              <button type="button" className="generic-action" onClick={resetAll}>Reset search</button>
            </div>
          ) : activeTab === 'activities' ? (
            <div className="activity-grid activity-list-grid">
              {results.map(act => (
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
          ) : (
            <div className="package-grid list-grid">
              {results.map(pkg => (
                <PackageCard
                  key={pkg.slug}
                  pkg={pkg}
                  wishlist={wishlist}
                  toggleWishlist={toggleWishlist}
                  onRequestCallback={title => openEnquiry(title)}
                />
              ))}
            </div>
          )}

          <Pagination
            currentPage={meta.current_page}
            lastPage={meta.last_page}
            total={meta.total}
            perPage={meta.per_page}
            onPageChange={nextPage => {
              updateParams({ page: nextPage })
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            itemLabel={activeTab}
          />
        </section>
      </div>
    </main>
  )
}
