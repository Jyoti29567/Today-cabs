import { useEffect, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import Pagination from '../components/Pagination'
import { SkeletonCards } from '../components/Skeleton'
import { destinations as fallbackDestinations } from '../data/travelData'
import { normalizeDestination } from '../utils/formatters'
import { apiFetch } from '../utils/api'

const PER_PAGE = 6

export default function DestinationListPage() {
  const { region } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const invalidRegion = Boolean(region && region.toLowerCase() !== 'india')

  const page = Math.max(1, Number(searchParams.get('page') || 1))
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [items, setItems] = useState(fallbackDestinations.slice(0, PER_PAGE))
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: fallbackDestinations.length, per_page: PER_PAGE })
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (invalidRegion) return
    const params = new URLSearchParams({
      region: 'India',
      per_page: String(PER_PAGE),
      page: String(page),
    })
    if (query.trim()) params.set('q', query.trim())

    apiFetch(`/api/destinations?${params.toString()}`)
      .then(response => (response.ok ? response.json() : Promise.reject(new Error('Could not load destinations'))))
      .then(data => {
        if (data.data) {
          setItems(data.data.map(normalizeDestination))
          setMeta({
            current_page: data.current_page || 1,
            last_page: data.last_page || 1,
            total: data.total || data.data.length,
            per_page: data.per_page || PER_PAGE,
          })
          setLoadError('')
        }
      })
      .finally(() => setLoading(false))
      .catch(() => {
        setLoadError('Live destinations are unavailable. Showing saved India destinations.')
      })
  }, [invalidRegion, page, query])

  if (invalidRegion) return <Navigate to="/destinations/india" replace />

  const updatePage = nextPage => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(nextPage))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="list-page">
      <div className="page-heading">
        <p className="kicker">DISCOVER INDIA</p>
        <h1>Indian Destinations</h1>
        <div className="result-search">
          <input
            value={query}
            onChange={e => { setQuery(e.target.value); updatePage(1) }}
            placeholder="Search Kashmir, Ladakh, Kerala, Goa, Sikkim..."
          />
          <button type="button" onClick={() => updatePage(1)}>Search</button>
        </div>
        {loadError && <p className="destination-load-error" role="status">{loadError}</p>}
      </div>

      {loading ? (
        <SkeletonCards count={6} className="destination-list-grid" variant="image" />
      ) : (
        <div className="destination-list-grid">
          {items.map(destination => (
            <Link className="destination-card" to={`/destination/${destination.slug}`} key={destination.slug}>
              <img src={destination.image} alt={destination.name}/>
              <div className="destination-shade"/>
              <div className="destination-info">
                <h3>{destination.name}</h3>
                <p>{destination.trips}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="pagination-container">
        <Pagination
          currentPage={meta.current_page}
          lastPage={meta.last_page}
          total={meta.total}
          perPage={meta.per_page}
          onPageChange={updatePage}
          itemLabel="destinations"
        />
      </div>
    </main>
  )
}
