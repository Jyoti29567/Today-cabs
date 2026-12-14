import { Fragment, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from './Icon'
import { useCms } from '../context/useCms'

const fallbackHeroSlides = [
  'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1800&q=85',
  'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1800&q=85',
  'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1800&q=85',
  'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1800&q=85',
]

const fallbackSettings = {
  hero_badge: '★ 4.8 Rated • 50,000+ Happy Travellers • 100% Curated India Trips',
  hero_title: "It's time for new India Adventures",
  hero_subtitle: 'Discover handpicked Indian tour packages, mountain expeditions & local experiences',
}

export default function Hero({ banners = [], settings = fallbackSettings }) {
  const { settings: cmsSettings } = useCms()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeSlide, setActiveSlide] = useState(0)
  const heroSlides = banners.length
    ? banners.map(banner => ({
      image: window.matchMedia('(max-width: 560px)').matches && banner.mobile_image ? banner.mobile_image : banner.image,
      title: banner.title,
      subtitle: banner.subtitle,
      link: banner.cta_link || banner.link,
      ctaText: banner.cta_text,
    }))
    : fallbackHeroSlides.map(image => ({ image }))

  useEffect(() => {
    setActiveSlide(0)
  }, [heroSlides.length])

  useEffect(() => {
    if (heroSlides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return
      setActiveSlide(current => (current + 1) % heroSlides.length)
    }, 5000)

    return () => window.clearInterval(intervalId)
  }, [heroSlides.length])

  const search = event => {
    event.preventDefault()
    navigate(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <section className="thrill-hero-wrap">
      <div className="thrill-hero-banner" role="region" aria-label="Featured destinations" aria-roledescription="carousel">
        <div className="thrill-hero-slides" style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
          {heroSlides.map((slide, index) => (
            <div
              className="thrill-hero-slide"
              key={`${slide.image}-${index}`}
              style={{ backgroundImage: `url("${slide.image}")` }}
              aria-hidden="true"
            />
          ))}
        </div>
        <div className="thrill-hero-overlay" />
        <div className="thrill-hero-content">
          <div className="thrill-trust-pill">
            {(cmsSettings.hero_badge || settings.hero_badge).split('•').map(item => item.trim()).filter(Boolean).map((item, index, items) => (
              <Fragment key={item}>
                <span>{item}</span>
                {index < items.length - 1 && <span>•</span>}
              </Fragment>
            ))}
          </div>
          <h1>{cmsSettings.hero_title || settings.hero_title}</h1>
          <p className="thrill-hero-sub">{cmsSettings.hero_subtitle || settings.hero_subtitle}</p>
          <div className="thrill-search-box-wrap">
            <form className="home-search thrill-hero-search" onSubmit={search}>
              <Icon name="search" size={20} />
              <input
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="Search Kashmir, Ladakh, Kerala, Rajasthan, Goa..."
                aria-label="Search destinations and tour packages"
              />
              <button type="submit" className="home-search-submit">Search Trips</button>
            </form>
          </div>
        </div>
        <div className="thrill-hero-dots" aria-label="Choose hero image">
          {heroSlides.map((slide, index) => (
            <button
              className={index === activeSlide ? 'active' : ''}
              key={`${slide.image}-${index}`}
              type="button"
              onClick={() => setActiveSlide(index)}
              aria-label={`Show hero image ${index + 1}`}
              aria-pressed={index === activeSlide}
            />
          ))}
        </div>
      </div>

    </section>
  )
}
