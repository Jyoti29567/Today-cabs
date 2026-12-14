import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import PackageCard from '../components/PackageCard'
import Icon from '../components/Icon'
import {
  packages as fallbackPackages,
  packageGalleries,
  testimonials as fallbackTestimonials,
  faqs as fallbackFaqs,
} from '../data/travelData'
import { normalizeActivity, normalizePackage } from '../utils/formatters'
import { apiFetch } from '../utils/api'
import { useCms } from '../context/useCms'
import Seo from '../components/Seo'

const curatedCollections = [
  { title: 'Honeymoon Specials', sub: 'Kashmir, Kerala & Andaman', to: '/honeymoon-packages', img: 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=700&q=80' },
  { title: 'Group Expeditions', sub: 'Ladakh & Spiti Road Trips', to: '/group-tours', img: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=700&q=80' },
  { title: 'Weekend Getaways', sub: '3–4 Day Quick Escapes', to: '/weekend-getaways', img: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=700&q=80' },
  { title: 'Family Holidays', sub: 'Comfort Stays & Sightseeing', to: '/family-holidays', img: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=700&q=80' },
  { title: 'Wildlife Safaris', sub: 'Jim Corbett Tiger Trails', to: '/category/wildlife', img: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=700&q=80' },
  { title: 'Spiritual Circuits', sub: 'Varanasi, Ayodhya & Kedarnath', to: '/category/pilgrimage', img: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=700&q=80' },
]

const fallbackSettings = {
  trust_travellers: '50,000+',
  trust_states: '12+ States',
  trust_rating: '4.8 / 5',
  trust_support: '24/7 Support',
  hero_badge: '★ 4.8 Rated • 50,000+ Happy Travellers • 100% Curated India Trips',
  hero_title: "It's time for new India Adventures",
  hero_subtitle: 'Discover handpicked Indian tour packages, mountain expeditions & local experiences',
}

const fallbackSupportMessages = [
  { id: 'traveller-1', title: 'Traveller', content: 'Hello, I’m travelling to Jaipur next month. Could you help me confirm my pickup details?', data: { role: 'user' } },
  { id: 'team-1', title: 'TodayCabs', content: 'Welcome to TodayCabs. Share your travel date and booking details, and we’ll help you review your pickup information.', data: { role: 'team' } },
  { id: 'traveller-2', title: 'Traveller', content: 'Thanks. I also have a question about my Rajasthan itinerary and route.', data: { role: 'user' } },
  { id: 'team-2', title: 'Travel support', content: 'Of course. Send us an enquiry or request a callback for guidance with your package details.', data: { role: 'team' } },
]

const fallbackSupportBenefits = [
  { id: 'assistance', title: 'Personalised travel assistance', subtitle: 'Get guidance on your package, itinerary and essential trip details.', data: { icon: 'map' } },
  { id: 'pickup', title: 'Pickup and route coordination', subtitle: 'Confirm pickup points, local travel plans and route information.', data: { icon: 'mapPin' } },
  { id: 'itinerary', title: 'Help with itinerary updates', subtitle: 'Ask us about your dates, inclusions or changes to your travel plan.', data: { icon: 'calendar' } },
  { id: 'team', title: 'Speak with the TodayCabs team', subtitle: 'Send a package enquiry or request a callback for booking assistance.', data: { icon: 'phone' } },
]

function HimalayanPromoSlider({ items, kicker, brand, ctaLabel }) {
  const slides = items.filter(item => (item.slug || item.link) && item.image).slice(0, 4)
  const [activeSlide, setActiveSlide] = useState(0)
  const [transitionEnabled, setTransitionEnabled] = useState(true)
  const trackSlides = slides.length > 1 ? [...slides, slides[0]] : slides

  useEffect(() => {
    setActiveSlide(0)
  }, [slides.length])

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return
      setActiveSlide(current => (current >= slides.length ? current : current + 1))
    }, 5000)

    return () => window.clearInterval(intervalId)
  }, [slides.length])

  useEffect(() => {
    if (activeSlide !== slides.length || slides.length < 2) return undefined

    const resetTimeout = window.setTimeout(() => {
      setTransitionEnabled(false)
      setActiveSlide(0)
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setTransitionEnabled(true))
      })
    }, 850)

    return () => window.clearTimeout(resetTimeout)
  }, [activeSlide, slides.length])

  const showPrevious = () => {
    if (activeSlide === slides.length) return
    setActiveSlide(current => (current > 0 ? current - 1 : slides.length - 1))
  }

  const showNext = () => {
    if (activeSlide === slides.length) return
    setActiveSlide(current => {
      if (current < slides.length - 1) return current + 1
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : slides.length
    })
  }

  if (!slides.length) return null

  const selectedSlide = activeSlide === slides.length ? 0 : activeSlide

  return (
    <section
      className="home-himalayan-promo"
      role="region"
      aria-label="Featured Himalayan tour packages"
      aria-roledescription="carousel"
    >
      <div
        className={`home-himalayan-promo-track${transitionEnabled ? '' : ' no-transition'}`}
        style={{ transform: `translateX(-${activeSlide * 100}%)` }}
      >
        {trackSlides.map((item, index) => {
          const isLoopClone = index === slides.length
          const isActive = index === activeSlide
          return (
            <article
              className="home-himalayan-promo-slide"
              key={`${item.id || item.slug}-${isLoopClone ? 'loop' : 'main'}`}
              style={{ backgroundImage: `url("${item.image}")` }}
              aria-hidden={!isActive}
            >
              <div className="home-himalayan-promo-copy">
                <p className="home-himalayan-promo-kicker">{kicker}</p>
                <h3>{item.title}</h3>
                <p className="home-himalayan-promo-route">{item.subtitle || item.location || item.content}</p>
                <Link
                  className="home-himalayan-promo-cta"
                  to={item.link || `/packages/${item.slug}`}
                  tabIndex={isActive ? undefined : -1}
                >
                  {item.link_label || ctaLabel} <Icon name="arrow" size={16} />
                </Link>
              </div>
            </article>
          )
        })}
      </div>
      <span className="home-himalayan-promo-brand">{brand}</span>
      {slides.length > 1 && (
        <>
          <button
            className="home-himalayan-promo-arrow previous"
            type="button"
            onClick={showPrevious}
            disabled={activeSlide === slides.length}
            aria-label="Previous Himalayan package"
          >
            <Icon name="chevronLeft" size={20} />
          </button>
          <button
            className="home-himalayan-promo-arrow next"
            type="button"
            onClick={showNext}
            disabled={activeSlide === slides.length}
            aria-label="Next Himalayan package"
          >
            <Icon name="chevronRight" size={20} />
          </button>
          <div className="home-himalayan-promo-dots" aria-label="Choose a Himalayan package">
            {slides.map((item, index) => (
              <button
                className={index === selectedSlide ? 'active' : ''}
                key={item.id || item.slug}
                type="button"
                onClick={() => {
                  setTransitionEnabled(true)
                  setActiveSlide(index)
                }}
                aria-label={`Show package ${index + 1}: ${item.title}`}
                aria-pressed={index === selectedSlide}
                disabled={activeSlide === slides.length}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export default function HomePage({ wishlist, toggleWishlist, openCallback, openEnquiry }) {
  const { settings: cmsSettings, sections } = useCms()
  const [activeDestFilter, setActiveDestFilter] = useState('all')
  const [livePackages, setLivePackages] = useState(fallbackPackages)
  const [liveDestinations, setLiveDestinations] = useState([])
  const [liveActivities, setLiveActivities] = useState([])
  const [liveBlogs, setLiveBlogs] = useState([])
  const [liveTestimonials, setLiveTestimonials] = useState(fallbackTestimonials)
  const [liveFaqs, setLiveFaqs] = useState(fallbackFaqs)
  const [liveBanners, setLiveBanners] = useState([])
  const [liveCategories, setLiveCategories] = useState([])
  const [liveSettings, setLiveSettings] = useState(fallbackSettings)
  const [loadError, setLoadError] = useState(false)
  const testimonialTrackRef = useRef(null)
  const collectionTrackRef = useRef(null)
  const collectionResetTimeoutRef = useRef(null)
  const supportChatRef = useRef(null)
  const [supportChatVisible, setSupportChatVisible] = useState(false)

  useEffect(() => {
    apiFetch('/api/packages?region=India&per_page=100')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        const domesticPackages = (data.data || []).filter(
          pkg => pkg.destination?.region?.toLowerCase() === 'india'
        )
        if (domesticPackages.length) {
          setLivePackages(domesticPackages.map(normalizePackage))
        }
      })
      .catch(() => setLoadError(true))

    apiFetch('/api/activities?per_page=4')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (data.data?.length) {
          setLiveActivities(data.data.map(normalizeActivity))
        }
      })
      .catch(() => {})

    apiFetch('/api/blogs?per_page=3')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (data.data?.length) setLiveBlogs(data.data)
      })
      .catch(() => {})

    apiFetch('/api/testimonials')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (data.data?.length) setLiveTestimonials(data.data)
      })
      .catch(() => {})

    apiFetch('/api/faqs')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (data.data?.length) setLiveFaqs(data.data)
      })
      .catch(() => {})

    apiFetch('/api/banners')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (data.data?.length) setLiveBanners(data.data)
      })
      .catch(() => {})

    apiFetch('/api/categories')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (data.data?.length) setLiveCategories(data.data)
      })
      .catch(() => {})

    apiFetch('/api/destinations?region=India')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (data.data?.length) setLiveDestinations(data.data)
      })
      .catch(() => {})

    apiFetch('/api/settings')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        if (data.data) setLiveSettings(current => ({ ...current, ...data.data }))
      })
      .catch(() => {})
  }, [])

  const mergedSettings = useMemo(() => ({ ...liveSettings, ...cmsSettings }), [liveSettings, cmsSettings])

  const destinationTabs = useMemo(() => {
    if (liveDestinations.length) {
      return [['all', 'All India'], ...liveDestinations.slice(0, 8).map(d => [d.slug, d.name])]
    }
    return [
      ['all', 'All India'],
      ['kashmir', 'Kashmir'],
      ['ladakh', 'Ladakh'],
      ['kerala', 'Kerala'],
      ['rajasthan', 'Rajasthan'],
      ['himachal-pradesh', 'Himachal'],
      ['uttarakhand', 'Uttarakhand'],
      ['goa', 'Goa'],
      ['andaman', 'Andaman'],
    ]
  }, [liveDestinations])

  const filtered = useMemo(() => {
    let list = livePackages
    if (activeDestFilter !== 'all') {
      list = list.filter(pkg => pkg.destinationSlug === activeDestFilter)
    }
    return list.slice(0, 4)
  }, [activeDestFilter, livePackages])

  const homepageSectionRecords = useMemo(
    () => sections.filter(section => section.location === 'homepage'),
    [sections],
  )
  const homepageSections = useMemo(
    () => homepageSectionRecords.filter(section => section.is_active !== false),
    [homepageSectionRecords],
  )

  const destinationRows = useMemo(() => {
    const savedGroups = homepageSectionRecords.filter(section => section.type === 'destination_group')
    const configuredGroups = homepageSections.filter(section => section.type === 'destination_group')
    const groups = savedGroups.length
      ? configuredGroups.map(section => {
        const slugs = section.data?.destination_slugs || []
        const routeSlug = section.link?.match(/^\/destination\/([^/?#]+)/)?.[1]
        return {
          ...section,
          slug: routeSlug || section.data?.destination_slug || '',
          slugs,
          href: section.link || '/india-tour-packages',
        }
      })
      : [
        { title: 'Kashmir & Ladakh Tours', slug: 'kashmir', slugs: ['kashmir', 'ladakh'], href: '/destination/kashmir' },
        { title: 'Rajasthan & Heritage Escapes', slug: 'rajasthan', slugs: ['rajasthan', 'varanasi'], href: '/destination/rajasthan' },
        { title: 'Kerala, Goa & Island Holidays', slug: 'kerala', slugs: ['kerala', 'goa', 'andaman'], href: '/destination/kerala' },
        { title: 'Himalayan Retreats & Weekends', slug: 'himachal-pradesh', slugs: ['himachal-pradesh', 'uttarakhand', 'sikkim', 'meghalaya', 'jim-corbett'], href: '/destination/himachal-pradesh' },
      ]

    return groups
      .map(group => {
        const packageIds = Array.isArray(group.data?.package_ids) ? group.data.package_ids.map(Number) : []
        const items = packageIds.length
          ? livePackages.filter(pkg => packageIds.includes(Number(pkg.id)))
          : livePackages.filter(pkg => group.slugs.includes(pkg.destinationSlug))
        return { ...group, items: items.slice(0, 4) }
      })
      .filter(group => group.items.length > 0)
  }, [homepageSectionRecords, homepageSections, livePackages])

  const promoItems = useMemo(() => {
    const savedSlides = homepageSectionRecords.filter(section => section.type === 'promo_slide')
    const configuredSlides = homepageSections.filter(section => section.type === 'promo_slide')
    if (savedSlides.length) return configuredSlides
    const himalayanGroup = destinationRows.find(group => group.slug === 'himachal-pradesh' || group.slugs?.includes('himachal-pradesh'))
    return himalayanGroup?.items || []
  }, [destinationRows, homepageSectionRecords, homepageSections])

  const supportBubbles = useMemo(() => {
    const saved = homepageSectionRecords.filter(section => section.type === 'support_bubble')
    const configured = homepageSections.filter(section => section.type === 'support_bubble')
    return saved.length ? configured : fallbackSupportMessages
  }, [homepageSectionRecords, homepageSections])

  const supportBenefits = useMemo(() => {
    const saved = homepageSectionRecords.filter(section => section.type === 'support_benefit')
    const configured = homepageSections.filter(section => section.type === 'support_benefit')
    return saved.length ? configured : fallbackSupportBenefits
  }, [homepageSectionRecords, homepageSections])

  const promoVisible = ![false, 0, '0', 'false'].includes(mergedSettings.home_himalayan_promo_enabled)

  const dynamicCollections = useMemo(() => {
    if (!liveCategories.length) return curatedCollections

    return liveCategories.slice(0, 6).map(category => {
      const matchingPackage = livePackages.find(pkg => pkg.categorySlug === category.slug)
      return {
        title: category.name,
        sub: category.description || `${category.packages_count || 0} curated packages`,
        to: `/category/${category.slug}`,
        img: category.image || matchingPackage?.image || curatedCollections[0].img,
      }
    })
  }, [liveCategories, livePackages])

  useEffect(() => {
    const chat = supportChatRef.current
    if (!chat || supportChatVisible) return undefined

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSupportChatVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.3 })

    observer.observe(chat)
    return () => observer.disconnect()
  }, [destinationRows, supportChatVisible])

  const scrollTestimonials = direction => {
    const track = testimonialTrackRef.current
    const firstCard = track?.querySelector('.testimonial-card')
    if (!track || !firstCard) return

    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0
    const step = firstCard.getBoundingClientRect().width + gap
    const maxScroll = track.scrollWidth - track.clientWidth
    const atStart = track.scrollLeft <= 8
    const atEnd = track.scrollLeft >= maxScroll - 8
    const target = direction > 0
      ? (atEnd ? 0 : Math.min(maxScroll, track.scrollLeft + step))
      : (atStart ? maxScroll : Math.max(0, track.scrollLeft - step))

    track.scrollTo({ left: target, behavior: 'smooth' })
  }

  useEffect(() => {
    if (liveTestimonials.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const intervalId = window.setInterval(() => {
      const track = testimonialTrackRef.current
      const carousel = track?.parentElement
      const card = track?.querySelector('.testimonial-card')
      if (!track || !carousel || !card || document.visibilityState === 'hidden') return
      if (carousel.querySelector(':focus-visible')) return

      const bounds = carousel.getBoundingClientRect()
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return

      const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0
      const maxScroll = track.scrollWidth - track.clientWidth
      const atEnd = track.scrollLeft >= maxScroll - 8
      const step = card.getBoundingClientRect().width + gap
      track.scrollTo({
        left: atEnd ? 0 : Math.min(maxScroll, track.scrollLeft + step),
        behavior: 'smooth',
      })
    }, 5000)

    return () => window.clearInterval(intervalId)
  }, [liveTestimonials.length])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const intervalId = window.setInterval(() => {
      const track = collectionTrackRef.current
      const viewport = track?.parentElement
      const firstTile = track?.querySelector('.collection-tile')
      if (!track || !viewport || !firstTile || document.visibilityState === 'hidden') return

      const bounds = viewport.getBoundingClientRect()
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return

      const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0
      const maxScroll = track.scrollWidth - track.clientWidth
      if (maxScroll <= 8) return

      const step = firstTile.getBoundingClientRect().width + gap
      const nextScroll = Math.min(maxScroll, track.scrollLeft + step)
      track.scrollTo({
        left: nextScroll,
        behavior: 'smooth',
      })

      if (nextScroll >= maxScroll - 8) {
        window.clearTimeout(collectionResetTimeoutRef.current)
        collectionResetTimeoutRef.current = window.setTimeout(() => {
          if (!track.isConnected) return
          track.style.scrollBehavior = 'auto'
          track.style.scrollSnapType = 'none'
          track.scrollLeft = 0
          track.getBoundingClientRect()
          track.style.removeProperty('scroll-behavior')
          track.style.removeProperty('scroll-snap-type')
          collectionResetTimeoutRef.current = null
        }, 850)
      }
    }, 5000)

    return () => {
      window.clearInterval(intervalId)
      window.clearTimeout(collectionResetTimeoutRef.current)
    }
  }, [])

  const supportSection = (
    <section className="home-travel-support" aria-labelledby="home-travel-support-title">
      <div className="home-travel-support-inner">
        <div className="home-travel-support-visual" aria-hidden="true">
          <div className="home-support-phone">
            <div className="home-support-notch" />
            <div className="home-support-phone-header">
              <strong>{mergedSettings.home_support_chat_heading || 'TodayCabs Travel Support'}</strong>
              <span>{mergedSettings.home_support_chat_subheading || 'Rajasthan trip assistance'}</span>
              {mergedSettings.home_support_phone && <span>{mergedSettings.home_support_phone}</span>}
            </div>
            <div
              ref={supportChatRef}
              className={`home-support-chat${supportChatVisible ? ' is-visible' : ''}`}
            >
              {supportBubbles.map(message => {
                const role = message.data?.role === 'user' ? 'user' : 'team'
                return (
                  <p className={`home-support-bubble ${role}`} key={message.id || message.key}>
                    {role === 'team' && <strong>{message.title}</strong>}
                    {message.content || message.subtitle}
                  </p>
                )
              })}
            </div>
            <div className="home-support-compose">
              <span>{mergedSettings.home_support_compose || 'Ask about your trip'}</span>
              <Icon name="arrow" size={15} />
            </div>
          </div>
          <span className="home-support-badge"><Icon name="help" size={16} /> Trip support</span>
        </div>
        <div className="home-travel-support-content">
          <p className="kicker">{mergedSettings.home_support_kicker || 'RAJASTHAN TRIP SUPPORT'}</p>
          <h2 id="home-travel-support-title">{mergedSettings.home_support_title || 'Personal support for a smoother Rajasthan trip'}</h2>
          <p className="home-travel-support-intro">
            {mergedSettings.home_support_intro || 'From pickup coordination to itinerary questions, get clear guidance from the TodayCabs team for your Rajasthan journey.'}
          </p>
          <div className="home-travel-support-benefits">
            {supportBenefits.map(benefit => (
              <article key={benefit.id || benefit.key}>
                <span><Icon name={benefit.data?.icon || 'map'} size={18} /></span>
                <div>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.subtitle || benefit.content}</p>
                </div>
              </article>
            ))}
          </div>
          {mergedSettings.home_support_cta_link ? (
            <Link className="home-support-callback" to={mergedSettings.home_support_cta_link}>
              <Icon name="phone" size={16} /> {mergedSettings.home_support_cta || 'Request a callback'}
            </Link>
          ) : (
            <button className="home-support-callback" type="button" onClick={openCallback}>
              <Icon name="phone" size={16} /> {mergedSettings.home_support_cta || 'Request a callback'}
            </button>
          )}
        </div>
        <p className="home-travel-support-note">{mergedSettings.home_support_note || 'Thoughtful trip planning, with help when you need it.'}</p>
      </div>
    </section>
  )

  const promoSection = promoVisible && promoItems.length > 0 ? (
    <section className="section package-section">
      <HimalayanPromoSlider
        items={promoItems}
        kicker={mergedSettings.home_himalayan_kicker || 'CURATED HIMALAYAN ESCAPES'}
        brand={mergedSettings.home_himalayan_brand || 'TODAYCABS INDIA TOURS'}
        ctaLabel={mergedSettings.home_himalayan_cta || 'Explore this trip'}
      />
    </section>
  ) : null

  return (
    <main>
      <Seo />
      {loadError && (
        <p className="travel-data-warning" role="status">
          Live India travel data is unavailable. Showing saved destinations and packages.
        </p>
      )}
      <Hero banners={liveBanners} settings={mergedSettings} />

      <section className="section package-section" id="packages">
        <div className="section-heading">
          <div>
            <p className="kicker">{mergedSettings.home_packages_kicker || 'CURATED FOR YOU'}</p>
            <h2>{mergedSettings.home_packages_title || 'Handpicked India holiday packages'}</h2>
          </div>
          <Link className="view-all" to="/india-tour-packages">
            View all packages <Icon name="arrow" size={17} />
          </Link>
        </div>
        <div className="home-dest-tabs" role="tablist" aria-label="Filter packages by Indian destination">
          {destinationTabs.map(([slug, label]) => (
            <button
              key={slug}
              type="button"
              role="tab"
              aria-selected={activeDestFilter === slug}
              className={activeDestFilter === slug ? 'active' : ''}
              onClick={() => setActiveDestFilter(slug)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="package-grid showcase-package-grid">
          {filtered.map(pkg => (
            <PackageCard
              key={pkg.slug}
              pkg={pkg}
              wishlist={wishlist}
              toggleWishlist={toggleWishlist}
              variant="showcase"
              onRequestCallback={title => (openEnquiry ? openEnquiry(title) : openCallback())}
            />
          ))}
        </div>
      </section>

      {liveTestimonials.length > 0 && (
        <section className="testimonial-section" aria-label="Traveller reviews">
          <div className="testimonial-inner">
            <div className="testimonial-heading">
              <div>
                <p className="kicker">TRAVELLER REVIEWS</p>
                <h2>Stories from our travellers</h2>
              </div>
            </div>
            <div className="testimonial-carousel">
              <div className="testimonial-track" ref={testimonialTrackRef}>
                {liveTestimonials.map((item, index) => {
                  const tripText = (item.trip || '').toLowerCase()
                  const matchingPackage = livePackages.find(pkg => {
                    const packageTitle = String(pkg.title || '').toLowerCase()
                    const destinationName = String(pkg.destinationName || pkg.destination?.name || pkg.destination || '').toLowerCase()
                    return tripText && (
                      packageTitle.includes(tripText) ||
                      (destinationName && tripText.includes(destinationName))
                    )
                  }) || livePackages[index % Math.max(livePackages.length, 1)]
                  const packageImages = Array.isArray(matchingPackage?.images)
                    ? matchingPackage.images.map(image =>
                      typeof image === 'string' ? image : image?.url || image?.image_url || image?.image || image?.path
                    )
                    : []
                  const photos = matchingPackage
                    ? [...new Set([
                      matchingPackage.image,
                      ...packageImages,
                      ...(packageGalleries[matchingPackage.slug] || []),
                    ].filter(Boolean))].slice(0, 4)
                    : []
                  return (
                    <article className="testimonial-card" key={`${item.name}-${index}`}>
                      <div className="testimonial-card-head">
                        <span className="testimonial-avatar" aria-hidden="true">
                          {(item.name || 'T').split(/\s+/).map(part => part[0]).slice(0, 2).join('')}
                        </span>
                        <div>
                          <strong>{item.name}</strong>
                          <span>{item.trip || 'India holiday'}</span>
                        </div>
                        {item.rating && <b className="testimonial-rating">★ {item.rating}</b>}
                      </div>
                      <p className="testimonial-quote">“{item.text}”</p>
                      {photos.length > 0 && (
                        <div className="testimonial-photos">
                          {photos.map((photo, photoIndex) => (
                            <img key={`${photo}-${photoIndex}`} src={photo} alt={`${item.trip || 'Trip'} photo ${photoIndex + 1}`} />
                          ))}
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
              <div className="testimonial-controls">
                <button className="previous" type="button" onClick={() => scrollTestimonials(-1)} aria-label="Previous reviews">‹</button>
                <button className="next" type="button" onClick={() => scrollTestimonials(1)} aria-label="Next reviews">›</button>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="kicker">{mergedSettings.home_collections_kicker || 'TRAVEL BY STYLE'}</p>
            <h2>{mergedSettings.home_collections_title || 'Curated India collections'}</h2>
          </div>
          <Link className="view-all" to="/india-tour-packages">Explore all <Icon name="arrow" size={17} /></Link>
        </div>
        <div
          className="collection-grid"
          ref={collectionTrackRef}
          role="region"
          aria-label="Curated India travel collections"
          aria-roledescription="carousel"
          tabIndex={0}
        >
          {[...dynamicCollections, ...dynamicCollections.slice(0, 4)].map((col, index) => {
            const isLoopClone = index >= dynamicCollections.length
            return (
            <Link
              className="collection-tile"
              to={col.to}
              key={`${col.to}-${isLoopClone ? 'loop' : 'main'}`}
              aria-hidden={isLoopClone || undefined}
              tabIndex={isLoopClone ? -1 : undefined}
            >
              <img src={col.img} alt={col.title} />
              <div className="collection-shade" />
              <div className="collection-text">
                <span className="collection-label">CURATED ESCAPE</span>
                <strong>{col.title}</strong>
                <span>{col.sub}</span>
                <b>Explore collection <Icon name="arrow" size={15} /></b>
              </div>
            </Link>
            )
          })}
        </div>
      </section>

      {destinationRows.map(group => (
        <Fragment key={group.title}>
          <section className="section package-section">
            <div className="section-heading">
              <div>
                <p className="kicker">DESTINATION SPECIALS</p>
                <h2>{group.title}</h2>
              </div>
              <Link className="view-all" to={group.href || `/destination/${group.slug}`}>
                {group.link_label || 'View all'} <Icon name="arrow" size={17} />
              </Link>
            </div>
            <div className="package-grid showcase-package-grid">
              {group.items.map(pkg => (
                <PackageCard
                  key={pkg.slug}
                  pkg={pkg}
                  wishlist={wishlist}
                  toggleWishlist={toggleWishlist}
                  variant="showcase"
                  onRequestCallback={title => (openEnquiry ? openEnquiry(title) : openCallback())}
                />
              ))}
            </div>
          </section>
          {(group.slug === 'rajasthan' || group.slugs?.includes('rajasthan')) && supportSection}
        </Fragment>
      ))}
      {!destinationRows.some(group => group.slug === 'rajasthan' || group.slugs?.includes('rajasthan')) && supportSection}
      {promoSection}

      {liveActivities.length > 0 && (
        <section className="section" id="activities">
          <div className="section-heading">
            <div>
              <p className="kicker">THINGS TO DO IN INDIA</p>
              <h2>Best experiences &amp; adventure activities</h2>
            </div>
            <Link className="view-all" to="/activities">
              Explore all activities <Icon name="arrow" size={17} />
            </Link>
          </div>
          <div className="activity-grid">
            {liveActivities.map(act => (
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
                    <Link
                      to={`/activities/${act.slug}`}
                      className="activity-cta"
                      style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="thrill-why-strip">
        <div className="thrill-why-inner">
          <article>
            <span className="thrill-why-icon"><Icon name="users" size={20} /></span>
            <div><strong>{mergedSettings.trust_travellers}</strong><span>{mergedSettings.trust_travellers_label || 'Happy India travellers'}</span></div>
          </article>
          <article>
            <span className="thrill-why-icon"><Icon name="map" size={20} /></span>
            <div><strong>{mergedSettings.trust_states}</strong><span>{mergedSettings.trust_states_label || 'Domestic India specialists'}</span></div>
          </article>
          <article>
            <span className="thrill-why-icon"><Icon name="star" size={20} /></span>
            <div><strong>{mergedSettings.trust_rating}</strong><span>{mergedSettings.trust_rating_label || 'Verified guest rating'}</span></div>
          </article>
          <article>
            <span className="thrill-why-icon"><Icon name="phone" size={20} /></span>
            <div><strong>{mergedSettings.trust_support}</strong><span>{mergedSettings.trust_support_label || 'Dedicated local trip captains'}</span></div>
          </article>
        </div>
      </section>

      {liveBlogs.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <div>
              <p className="kicker">INDIA TRAVEL GUIDES</p>
              <h2>Stories, routes &amp; planning tips</h2>
            </div>
            <Link className="view-all" to="/blog">
              Read all guides <Icon name="arrow" size={17} />
            </Link>
          </div>
          <div className="blog-grid">
            {liveBlogs.map(blog => (
              <Link className="blog-card" to={`/blog/${blog.slug}`} key={blog.slug}>
                <img src={blog.cover_image} alt={blog.title} />
                <div className="blog-card-body">
                  <span className="blog-tag">India Guide</span>
                  <h3>{blog.title}</h3>
                  <p>{blog.excerpt}</p>
                  <span className="blog-read-more">Read guide →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section faq-section" id="faqs">
        <div className="faq-heading">
          <p className="kicker">{mergedSettings.home_faqs_kicker || 'GOT QUESTIONS?'}</p>
          <h2>{mergedSettings.home_faqs_title || 'Frequently asked questions'}</h2>
          <p>{mergedSettings.home_faqs_subtitle || 'Find quick answers about custom holidays, booking support and planning your India trip.'}</p>
          <button type="button" onClick={openCallback}>Talk to a travel expert <Icon name="arrow" size={16} /></button>
        </div>
        <div className="faq-list">
          {liveFaqs.map((item, index) => (
            <details key={item.question} open={index === 0}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
      {sections.filter(section => section.location === 'homepage' && (section.type === 'cta' || section.type === 'content')).map(section => (
        <section className="section cms-home-cta" key={section.id}>
          {section.image && <img src={section.image} alt={section.title || ''} />}
          <div>
            <p className="kicker">{section.type === 'content' ? 'FEATURED STORY' : 'SPECIAL OFFER'}</p>
            <h2>{section.title}</h2>
            {section.subtitle && <p>{section.subtitle}</p>}
            {section.content && <p>{section.content}</p>}
            {section.link && <Link className="generic-action" to={section.link}>{section.link_label || 'Explore'}</Link>}
          </div>
        </section>
      ))}
    </main>
  )
}
