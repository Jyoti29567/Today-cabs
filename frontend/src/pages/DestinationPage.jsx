import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { destinations as fallbackDestinations, packages as fallbackPackages } from '../data/travelData'
import PackageCard from '../components/PackageCard'
import Pagination from '../components/Pagination'
import { SkeletonCards } from '../components/Skeleton'
import { normalizeActivity, normalizeDestination, normalizePackage } from '../utils/formatters'
import { apiFetch } from '../utils/api'
import Seo from '../components/Seo'

const PER_PAGE = 6

export default function DestinationPage({ wishlist, toggleWishlist, openEnquiry }) {
  const { slug } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page') || 1))

  const fallback = fallbackDestinations.find(item => item.slug === slug) || fallbackDestinations[0]
  const [destination, setDestination] = useState(fallback)
  const [destPackages, setDestPackages] = useState([])
  const [pkgMeta, setPkgMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: PER_PAGE })
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    apiFetch(`/api/destinations/${slug}?page=${page}&per_page=${PER_PAGE}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (!active) return
        if (data.data) {
          setDestination(normalizeDestination(data.data))
        }
        if (data.packages) {
          setDestPackages((data.packages.data || []).map(normalizePackage))
          setPkgMeta({
            current_page: data.packages.current_page || 1,
            last_page: data.packages.last_page || 1,
            total: data.packages.total || 0,
            per_page: data.packages.per_page || PER_PAGE,
          })
        }
        if (data.activities) {
          setActivities(data.activities.map(normalizeActivity))
        }
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        const related = fallbackPackages.filter(pkg => pkg.destination.toLowerCase() === fallback.name.toLowerCase())
        setDestPackages(related)
        setPkgMeta({ current_page: 1, last_page: 1, total: related.length, per_page: PER_PAGE })
        setLoading(false)
      })

    return () => { active = false }
  }, [slug, page, fallback.name])

  const updatePage = nextPage => {
    setSearchParams({ page: String(nextPage) })
    window.scrollTo({ top: 380, behavior: 'smooth' })
  }

  return (
    <main>
      <Seo title={destination.meta_title || `Explore ${destination.name}`} description={destination.meta_description || destination.overview} keywords={destination.meta_keywords} image={destination.og_image || destination.image} canonical={destination.canonical_url} indexable={destination.is_indexable} />
      <section
        className="destination-hero"
        style={{ backgroundImage: `linear-gradient(90deg, rgba(14,34,52,.8), rgba(14,34,52,.18)), url(${destination.image})` }}
      >
        <div>
          <p>INDIA DESTINATION</p>
          <h1>Explore {destination.name}</h1>
          <div className="dest-hero-actions">
            <button type="button" className="dest-plan-btn" onClick={() => openEnquiry(`${destination.name} Custom Trip`)}>
              Plan this trip
            </button>
            <Link to={`/india-tour-packages?destination=${destination.slug}`} className="dest-browse-link">
              Browse all packages
            </Link>
          </div>
        </div>
      </section>

      <section className="section destination-overview">
        <div>
          <p className="kicker">DESTINATION OVERVIEW</p>
          <h2>Discover {destination.name}</h2>
          <p>{destination.overview || `${destination.name} offers memorable landscapes, local culture and handpicked experiences across India.`}</p>
        </div>
        <aside>
          <h3>Best time to visit</h3>
          <p>{destination.best_time || 'October to March'}</p>
          <h3>How to reach</h3>
          <p>Well connected by domestic flights, Indian Railways and private cabs.</p>
          <h3>Experiences available</h3>
          <p>{pkgMeta.total} Tour Packages • {activities.length} Local Activities</p>
        </aside>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="kicker">CURATED PACKAGES</p>
            <h2>{destination.name} holiday packages</h2>
          </div>
          <Link className="view-all" to="/india-tour-packages">All India Packages →</Link>
        </div>
        {loading ? (
          <SkeletonCards count={PER_PAGE} />
        ) : destPackages.length === 0 ? (
          <div className="empty-listing-card">
            <h3>Custom trips available for {destination.name}</h3>
            <p>Request a personalised {destination.name} itinerary crafted by our India specialists.</p>
            <button type="button" className="generic-action" onClick={() => openEnquiry(`${destination.name} Custom Holiday`)}>
              Request Custom Quote
            </button>
          </div>
        ) : (
          <>
            <div className="package-grid list-grid">
              {destPackages.map(pkg => (
                <PackageCard
                  key={pkg.slug}
                  pkg={pkg}
                  wishlist={wishlist}
                  toggleWishlist={toggleWishlist}
                  onRequestCallback={title => openEnquiry(title)}
                />
              ))}
            </div>
            <Pagination
              currentPage={pkgMeta.current_page}
              lastPage={pkgMeta.last_page}
              total={pkgMeta.total}
              perPage={pkgMeta.per_page}
              onPageChange={updatePage}
              itemLabel="packages"
            />
          </>
        )}
      </section>

      {activities.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <div>
              <p className="kicker">THINGS TO DO</p>
              <h2>Popular activities in {destination.name}</h2>
            </div>
            <Link className="view-all" to="/adventure-tours">All Activities →</Link>
          </div>
          <div className="activity-grid">
            {activities.map(act => (
              <article className="activity-card" key={act.slug}>
                <Link to={`/activities/${act.slug}`} className="activity-photo">
                  <img src={act.image} alt={act.name} />
                  <span className="activity-dest-tag">{destination.name}</span>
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
