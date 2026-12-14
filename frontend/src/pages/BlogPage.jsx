import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Pagination from '../components/Pagination'
import { LoadingStatus, SkeletonCards } from '../components/Skeleton'
import Seo from '../components/Seo'
import { apiFetch } from '../utils/api'

const PER_PAGE = 6

export function BlogListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page') || 1))
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [blogs, setBlogs] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: PER_PAGE })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    const params = new URLSearchParams({ per_page: String(PER_PAGE), page: String(page) })
    if (query.trim()) params.set('q', query.trim())
    apiFetch(`/api/blogs?${params.toString()}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (!active) return
        setBlogs(data.data || [])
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
        setLoading(false)
      })
    return () => { active = false }
  }, [page, query])

  const updatePage = nextPage => {
    setSearchParams({ page: String(nextPage), ...(query ? { q: query } : {}) })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="list-page">
      <div className="search-results-header">
        <p className="kicker">INDIA TRAVEL GUIDES &amp; JOURNAL</p>
        <h1>Explore India Travel Guides</h1>
        <div className="result-search">
          <input
            value={query}
            onChange={e => { setQuery(e.target.value); setSearchParams({ page: '1', q: e.target.value }) }}
            placeholder="Search Kashmir, Ladakh, Spiti, weekend getaways..."
          />
          <button type="button" onClick={() => updatePage(1)}>Search</button>
        </div>
      </div>

      <section className="section blog-list-section">
        {loading ? (
          <SkeletonCards count={PER_PAGE} className="blog-grid" />
        ) : blogs.length === 0 ? (
          <div className="empty-listing-card">
            <h3>No guides matched your search</h3>
            <button type="button" className="generic-action" onClick={() => { setQuery(''); setSearchParams({ page: '1' }) }}>
              Show all guides
            </button>
          </div>
        ) : (
          <div className="blog-grid">
            {blogs.map(blog => (
              <Link className="blog-card" to={`/blog/${blog.slug}`} key={blog.slug}>
                <img src={blog.cover_image} alt={blog.title} />
                <div className="blog-card-body">
                  <span className="blog-tag">India Guide</span>
                  <h3>{blog.title}</h3>
                  <p>{blog.excerpt}</p>
                  <span className="blog-read-more">Read full guide →</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <Pagination
          currentPage={meta.current_page}
          lastPage={meta.last_page}
          total={meta.total}
          perPage={meta.per_page}
          onPageChange={updatePage}
          itemLabel="guides"
        />
      </section>
    </main>
  )
}

export function BlogDetailPage() {
  const { slug } = useParams()
  const [blog, setBlog] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    apiFetch(`/api/blogs/${slug}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        setBlog(data.data || null)
        setRelated(data.related || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [slug])

  if (loading) {
    return <main className="generic-page"><LoadingStatus label="Loading travel guide..." /></main>
  }

  if (!blog) {
    return (
      <main className="generic-page">
        <section>
          <h1>Travel Guide Not Found</h1>
          <p>Explore our curated India travel guides and packages.</p>
          <Link className="generic-action" to="/blog">Back to Travel Guides</Link>
        </section>
      </main>
    )
  }

  return (
    <main className="blog-detail-page">
      <Seo title={blog.meta_title || blog.title} description={blog.meta_description || blog.excerpt} keywords={blog.meta_keywords} image={blog.og_image || blog.cover_image} canonical={blog.canonical_url} indexable={blog.is_indexable} />
      <div className="breadcrumbs-bar">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/blog">Travel Guides</Link>
        <span>/</span>
        <strong>{blog.title}</strong>
      </div>
      <article className="blog-article">
        <p className="kicker">INDIA TRAVEL GUIDE</p>
        <h1>{blog.title}</h1>
        {blog.published_at && <p className="blog-date">Published {String(blog.published_at).slice(0, 10)}</p>}
        {blog.cover_image && <img className="blog-cover" src={blog.cover_image} alt={blog.title} />}
        <div className="blog-body-text">
          {(blog.content || blog.excerpt || '').split('\n\n').map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
        <div className="blog-cta-box">
          <h3>Ready to plan this India trip?</h3>
          <p>Browse verified TodayCabs packages with handpicked stays and private cab transfers.</p>
          <Link className="generic-action" to="/india-tour-packages">Explore India Packages</Link>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <div>
              <p className="kicker">MORE STORIES</p>
              <h2>Related India travel guides</h2>
            </div>
          </div>
          <div className="blog-grid">
            {related.map(item => (
              <Link className="blog-card" to={`/blog/${item.slug}`} key={item.slug}>
                <img src={item.cover_image} alt={item.title} />
                <div className="blog-card-body">
                  <span className="blog-tag">India Guide</span>
                  <h3>{item.title}</h3>
                  <p>{item.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
