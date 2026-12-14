import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Pagination from '../components/Pagination'
import { SkeletonCards } from '../components/Skeleton'
import { destinations as fallbackDestinations } from '../data/travelData'
import { normalizeActivity } from '../utils/formatters'
import { apiFetch } from '../utils/api'

const PER_PAGE = 6

export default function ActivitiesPage({ openEnquiry }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page') || 1))
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [selectedDest, setSelectedDest] = useState(searchParams.get('destination') || '')
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get('max_price') || 15000))
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular')

  const [destinations, setDestinations] = useState(fallbackDestinations)
  const [activities, setActivities] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: PER_PAGE })
  const [loading, setLoading] = useState(true)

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
    const params = new URLSearchParams({
      per_page: String(PER_PAGE),
      page: String(page),
      max_price: String(maxPrice),
      sort,
    })
    if (query.trim()) params.set('q', query.trim())
    if (selectedDest) params.set('destination', selectedDest)

    apiFetch(`/api/activities?${params.toString()}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (!active) return
        setActivities((data.data || []).map(normalizeActivity))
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
        setActivities([])
        setLoading(false)
      })

    return () => { active = false }
  }, [page, query, selectedDest, maxPrice, sort])

  const updatePage = nextPage => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(nextPage))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetFilters = () => {
    setQuery('')
    setSelectedDest('')
    setMaxPrice(15000)
    setSort('popular')
    setSearchParams({ page: '1' })
  }

  return (
    <main className="list-page">
      <div className="search-results-header">
        <p className="kicker">INDIA ADVENTURE &amp; THINGS TO DO</p>
        <h1>Activities &amp; Local Experiences</h1>
        <div className="activities-top-tabs">
          <span className="active-tab-pill">Activities &amp; Sightseeing</span>
          <Link to="/category/adventure" className="tab-pill-link">Multi-Day Adventure Packages →</Link>
        </div>
        <div className="result-search">
          <input
            value={query}
            onChange={e => { setQuery(e.target.value); updatePage(1) }}
            placeholder="Search paragliding, rafting, scuba, shikara, safari..."
          />
          <button type="button" onClick={() => updatePage(1)}>Search</button>
        </div>
      </div>

      <div className="listing-layout">
        <aside className="filters">
          <div className="filters-head">
            <h3>Filters</h3>
            <button type="button" className="reset-filters-btn" onClick={resetFilters}>Reset</button>
          </div>
          <label>
            Indian Destination
            <select value={selectedDest} onChange={e => { setSelectedDest(e.target.value); updatePage(1) }}>
              <option value="">All destinations</option>
              {destinations.map(d => (
                <option key={d.slug} value={d.slug}>{d.name}</option>
              ))}
            </select>
          </label>
          <label>
            Max price: ₹{maxPrice.toLocaleString('en-IN')}
            <input
              type="range"
              min="1000"
              max="15000"
              step="500"
              value={maxPrice}
              onChange={e => { setMaxPrice(Number(e.target.value)); updatePage(1) }}
            />
          </label>
        </aside>

        <section>
          <div className="sort-bar">
            <span>{loading ? 'Preparing activities...' : `${meta.total} India activities found`}</span>
            <label>
              Sort by{' '}
              <select value={sort} onChange={e => { setSort(e.target.value); updatePage(1) }}>
                <option value="popular">Recommended</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
              </select>
            </label>
          </div>

          {loading ? (
            <SkeletonCards count={6} className="activity-grid activity-list-grid" />
          ) : activities.length === 0 ? (
            <div className="empty-listing-card">
              <h3>No activities match your filters</h3>
              <p>Reset your search or destination filter to browse all Indian activities.</p>
              <button type="button" className="generic-action" onClick={resetFilters}>Clear filters</button>
            </div>
          ) : (
            <div className="activity-grid activity-list-grid">
              {activities.map(act => (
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
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="activity-enq-btn"
                          onClick={() => openEnquiry(`${act.name} (${act.destinationName})`)}
                        >
                          Enquire
                        </button>
                        <Link to={`/activities/${act.slug}`} className="activity-cta" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                          Book Now
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <Pagination
            currentPage={meta.current_page}
            lastPage={meta.last_page}
            total={meta.total}
            perPage={meta.per_page}
            onPageChange={updatePage}
            itemLabel="activities"
          />
        </section>
      </div>
    </main>
  )
}
