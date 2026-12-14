import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from './Icon'
import { useAuth } from '../context/useAuth'
import { useCms } from '../context/useCms'

const indianDestinations = [
  { name: 'Kashmir', slug: 'kashmir' },
  { name: 'Ladakh', slug: 'ladakh' },
  { name: 'Himachal Pradesh', slug: 'himachal-pradesh' },
  { name: 'Uttarakhand', slug: 'uttarakhand' },
  { name: 'Rajasthan', slug: 'rajasthan' },
  { name: 'Kerala', slug: 'kerala' },
  { name: 'Goa', slug: 'goa' },
  { name: 'Andaman', slug: 'andaman' },
  { name: 'Sikkim', slug: 'sikkim' },
  { name: 'Meghalaya', slug: 'meghalaya' },
  { name: 'Varanasi', slug: 'varanasi' },
  { name: 'Jim Corbett', slug: 'jim-corbett' },
]

const collections = [
  { name: 'Honeymoon Specials', to: '/honeymoon-packages' },
  { name: 'Weekend Getaways', to: '/weekend-getaways' },
  { name: 'Family Holidays', to: '/family-holidays' },
  { name: 'Group Tours', to: '/group-tours' },
  { name: 'Festive Deals', to: '/deals' },
]

const defaultHeaderItems = [
  { id: 'nav-activities', title: 'Activities', link: '/activities' },
  { id: 'nav-group-tours', title: 'Group Tours', link: '/group-tours' },
  { id: 'nav-mice', title: 'MICE', link: '/mice' },
  { id: 'nav-guides', title: 'Guides', link: '/blog' },
]

export default function Header({ openAuth, wishlistCount = 0 }) {
  const { user, logout } = useAuth()
  const { settings, sections, saleCoupon } = useCms()
  const navigate = useNavigate()
  const [saleClock, setSaleClock] = useState(() => Date.now())
  const [menuOpen, setMenuOpen] = useState(false)
  const [indiaMenuOpen, setIndiaMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [headerQuery, setHeaderQuery] = useState('')
  useEffect(() => {
    if (!saleCoupon?.ends_at) return undefined

    const timer = window.setInterval(() => setSaleClock(Date.now()), 60000)
    return () => window.clearInterval(timer)
  }, [saleCoupon?.ends_at])

  const saleEndsAt = saleCoupon?.ends_at ? Date.parse(saleCoupon.ends_at) : NaN
  const saleRemaining = saleEndsAt - saleClock
  const saleMinutes = Math.max(0, Math.floor(saleRemaining / 60000))
  const saleDays = Math.floor(saleMinutes / 1440)
  const saleHours = Math.floor((saleMinutes % 1440) / 60)
  const saleRemainderMinutes = saleMinutes % 60
  const saleCountdown = Number.isFinite(saleEndsAt) && saleRemaining > 0
    ? `${saleDays}d ${String(saleHours).padStart(2, '0')}h ${String(saleRemainderMinutes).padStart(2, '0')}m`
    : ''
  const cmsMenuItems = sections.filter(section => section.location === 'header' && section.type === 'nav_item')
  const menuItems = cmsMenuItems.length ? cmsMenuItems : defaultHeaderItems
  const dropdownItems = sections.filter(section => section.location === 'header_dropdown')
  const cmsThemes = sections.filter(section => section.location === 'header_themes')
  const themeItems = cmsThemes.length
    ? cmsThemes.map(item => ({ name: item.title, to: item.link || '/' }))
    : collections

  const handleIndiaClick = event => {
    if (window.matchMedia('(max-width: 1200px)').matches) {
      event.preventDefault()
      setIndiaMenuOpen(current => !current)
      return
    }
    setMenuOpen(false)
    setIndiaMenuOpen(false)
  }

  const closeNav = () => {
    setMenuOpen(false)
    setIndiaMenuOpen(false)
    setUserMenuOpen(false)
  }

  const submitHeaderSearch = event => {
    event.preventDefault()
    closeNav()
    navigate(`/search?q=${encodeURIComponent(headerQuery.trim())}`)
  }

  const handleLogout = async () => {
    await logout()
    closeNav()
    navigate('/')
  }

  return (
    <>
      <div className="sale-strip">
        <strong>{settings.site_name || 'TodayCabs'}</strong>
        <span>{settings.sale_strip_text || 'INDIA FESTIVE SALE • Save up to 40% off on curated domestic trips'}</span>
        {saleCoupon && saleCountdown && (
          <div className="countdown" aria-label={`Coupon ${saleCoupon.code}; sale ends in ${saleCountdown}`}>
            <strong>{saleCoupon.code}</strong>
            <span>{saleCountdown}</span>
          </div>
        )}
      </div>
      <header className="header thrill-header">
        <button className="menu-btn" onClick={() => { setMenuOpen(!menuOpen); setIndiaMenuOpen(false) }} aria-label="Toggle menu" aria-expanded={menuOpen}>
          <Icon name="menu" />
        </button>
        <Link className="brand" to="/" aria-label={`${settings.site_name || 'TodayCabs'} home`} onClick={closeNav}>
          <img src={settings.logo || '/todaycabs-logo-transparent.png'} alt={settings.site_name || 'TodayCabs'} />
        </Link>

        <nav
          className={menuOpen ? 'nav open' : 'nav'}
          onMouseLeave={() => {
            if (!window.matchMedia('(max-width: 1200px)').matches) setIndiaMenuOpen(false)
          }}
        >
          <div
            className="nav-dropdown"
            onMouseEnter={() => {
              if (!window.matchMedia('(max-width: 1200px)').matches) setIndiaMenuOpen(true)
            }}
          >
            <Link
              to="/india-tour-packages"
              aria-expanded={indiaMenuOpen}
              onFocus={() => {
                if (!window.matchMedia('(max-width: 1200px)').matches) setIndiaMenuOpen(true)
              }}
              onClick={handleIndiaClick}
            >
              {settings.header_india_label || 'India Tours'} <Icon name="chevronDown" size={14} />
            </Link>
          </div>
          {menuItems.map(item => <Link key={item.id} to={item.link || '/'} onClick={closeNav}>{item.title}</Link>)}
          {indiaMenuOpen && (
            <div className="mega-menu">
              <div className="india-mega-menu">
                <div className="india-mega-cols">
                  <div>
                    <h3>Popular Indian Destinations</h3>
                    <div className="india-menu-destinations">
                      {(dropdownItems.length ? dropdownItems : indianDestinations.map(destination => ({ key: destination.slug, title: destination.name, link: `/destination/${destination.slug}` }))).map(destination => (
                        <Link key={destination.id || destination.key} to={destination.link} onClick={closeNav}>
                          {destination.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div className="india-mega-collections">
                    <h3>Explore by Theme</h3>
                    {themeItems.map(col => (
                      <Link key={col.to + col.name} to={col.to} onClick={closeNav}>
                        {col.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </nav>

        <div className="header-actions">
          <form className="header-search-bar" onSubmit={submitHeaderSearch}>
            <Icon name="search" size={17} />
            <input
              value={headerQuery}
              onChange={e => setHeaderQuery(e.target.value)}
              placeholder="Search destinations, tours..."
              aria-label="Search destinations, tours, and activities"
            />
          </form>
          <Link className="wishlist-link" to="/wishlist" aria-label="Wishlist" onClick={closeNav}>
            <Icon name="heart" size={18}/>
            {wishlistCount > 0 && <span className="wishlist-badge">{wishlistCount}</span>}
          </Link>
          <Link className="search-header mobile-only-search" to="/search" aria-label="Search packages" onClick={closeNav}>
            <Icon name="search" size={20}/>
          </Link>

          {user ? (
            <div className="user-menu-wrap">
              <button
                type="button"
                className="login user-pill"
                onClick={() => setUserMenuOpen(open => !open)}
                aria-expanded={userMenuOpen}
              >
                <span className="user-pill-avatar">{user.name?.slice(0, 1).toUpperCase() || 'U'}</span>
                <span className="user-pill-name">{user.name?.split(' ')[0]}</span>
                <Icon name="chevronDown" size={14} />
              </button>
              {userMenuOpen && (
                <div className="user-dropdown" onMouseLeave={() => setUserMenuOpen(false)}>
                  <div className="user-dropdown-head">
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </div>
                  <Link to="/my-account" onClick={closeNav}>My Account</Link>
                  <Link to="/my-bookings" onClick={closeNav}>My Bookings</Link>
                  <Link to="/wishlist" onClick={closeNav}>Saved Wishlist ({wishlistCount})</Link>
                  <button type="button" className="user-logout-btn" onClick={handleLogout}>
                    <Icon name="logout" size={14} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-header-links">
              <button type="button" className="login" aria-haspopup="dialog" onClick={() => openAuth('login')}>Login</button>
            </div>
          )}
        </div>
      </header>
    </>
  )
}
