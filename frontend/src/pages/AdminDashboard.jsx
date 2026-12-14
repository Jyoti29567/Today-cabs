import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AdminResourceModal from '../components/AdminResourceModal'
import AdminProfileModal from '../components/AdminProfileModal'
import Icon from '../components/Icon'
import Pagination from '../components/Pagination'
import { LoadingStatus, Skeleton, SkeletonTable } from '../components/Skeleton'
import { useAuth } from '../context/useAuth'
import { useCms } from '../context/useCms'
import {
  AdminButton,
  AdminConfirmDialog,
  AdminEmptyState,
  AdminFilterPills,
  AdminPageHeader,
  AdminStatusBadge,
} from '../components/AdminUI'
import CmsManager from '../components/CmsManager'
import { apiFetch } from '../utils/api'

const navItems = [
  ['Dashboard', 'grid', 'Overview'],
  ['Bookings', 'ticket', 'Sales & customers'],
  ['Enquiries', 'mail', 'Sales & customers'],
  ['Customers', 'users', 'Sales & customers'],
  ['Newsletter', 'bell', 'Sales & customers'],
  ['Tour Packages', 'box', 'Travel catalog'],
  ['Activities', 'spark', 'Travel catalog'],
  ['Destinations', 'map', 'Travel catalog'],
  ['Categories', 'tag', 'Travel catalog'],
  ['Coupons', 'card', 'Content & marketing'],
  ['Reviews', 'star', 'Content & marketing'],
  ['Blogs', 'article', 'Content & marketing'],
  ['FAQs', 'help', 'Content & marketing'],
  ['Banners', 'image', 'Content & marketing'],
  ['Testimonials', 'star', 'Content & marketing'],
  ['Website Settings', 'settings', 'Content & marketing'],
  ['CMS', 'layers', 'Content & marketing'],
]

const sectionDescriptions = {
  Bookings: 'Review reservations, traveller details and payment status.',
  Enquiries: 'Follow up with travellers and manage incoming trip requests.',
  Customers: 'Browse customer profiles and their booking history.',
  Newsletter: 'Manage subscribers opted in for India travel deals and updates.',
  'Tour Packages': 'Create and maintain your India holiday packages, itineraries and galleries.',
  Activities: 'Manage experiences, prices and availability.',
  Destinations: 'Keep destination details and travel content up to date.',
  Categories: 'Organise packages and activities into clear collections.',
  Coupons: 'Manage promotional codes and discount rules.',
  Reviews: 'Review traveller feedback and publication status.',
  Blogs: 'Publish travel guides and destination articles.',
  FAQs: 'Maintain answers to common traveller questions.',
  Banners: 'Manage promotional artwork and destination links.',
  Testimonials: 'Manage traveller stories shown on the homepage.',
  'Website Settings': 'Control homepage hero copy, section headings and trust statistics.',
  CMS: 'Manage global branding, header/footer menus, pages, sections and media.',
}

const resourceMap = {
  Customers: 'customers',
  Newsletter: 'subscribers',
  Destinations: 'destinations',
  Categories: 'categories',
  'Tour Packages': 'packages',
  Activities: 'activities',
  Bookings: 'bookings',
  Enquiries: 'enquiries',
  Blogs: 'blogs',
  Reviews: 'reviews',
  FAQs: 'faqs',
  Coupons: 'coupons',
  Banners: 'banners',
  Testimonials: 'testimonials',
}

const creatableSections = ['Destinations', 'Categories', 'Tour Packages', 'Activities', 'Blogs', 'FAQs', 'Coupons', 'Banners', 'Testimonials']

const tableColumnCounts = {
  'Tour Packages': 6,
  Activities: 5,
  Bookings: 7,
  Enquiries: 7,
  Destinations: 5,
  Customers: 6,
  Newsletter: 4,
}

const statusFiltersBySection = {
  Bookings: [
    { value: '', label: 'All' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'pending', label: 'Pending' },
    { value: 'cancelled', label: 'Cancelled' },
  ],
  Enquiries: [
    { value: '', label: 'All' },
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'qualified', label: 'Qualified' },
    { value: 'closed', label: 'Closed' },
  ],
  Blogs: [
    { value: '', label: 'All' },
    { value: 'published', label: 'Published' },
    { value: 'draft', label: 'Draft' },
  ],
}

const defaultWebsiteSettings = {
  trust_travellers: '50,000+',
  trust_travellers_label: 'Happy India travellers',
  trust_states: '12+ States',
  trust_states_label: 'Domestic India specialists',
  trust_rating: '4.8 / 5',
  trust_rating_label: 'Verified guest rating',
  trust_support: '24/7 Support',
  trust_support_label: 'Dedicated local trip captains',
  hero_badge: '★ 4.8 Rated • 50,000+ Happy Travellers • 100% Curated India Trips',
  hero_title: "It's time for new India Adventures",
  hero_subtitle: 'Discover handpicked Indian tour packages, mountain expeditions & local experiences',
  home_packages_kicker: 'CURATED FOR YOU',
  home_packages_title: 'Handpicked India holiday packages',
  home_collections_kicker: 'TRAVEL BY STYLE',
  home_collections_title: 'Curated India collections',
  home_support_kicker: 'RAJASTHAN TRIP SUPPORT',
  home_support_title: 'Personal support for a smoother Rajasthan trip',
  home_support_intro: 'From pickup coordination to itinerary questions, get clear guidance from the TodayCabs team for your Rajasthan journey.',
  home_support_cta: 'Request a callback',
  home_faqs_kicker: 'GOT QUESTIONS?',
  home_faqs_title: 'Frequently asked questions',
  home_faqs_subtitle: 'Find quick answers about custom holidays, booking support and planning your India trip.',
}

export default function AdminDashboard() {
  const { user, token, logout, saveAuth } = useAuth()
  const { refreshCms, settings: cmsSettings } = useCms()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialTab = navItems.some(([label]) => label === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'Dashboard'

  const [active, setActive] = useState(initialTab)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem('todaycabs-admin-collapsed') === '1')
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [profileModalOpen, setProfileModalOpen] = useState(false)

  const [dashboard, setDashboard] = useState(null)
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')
  const [records, setRecords] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 8 })
  const [searchQ, setSearchQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [resourceError, setResourceError] = useState('')
  const [toast, setToast] = useState('')
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [modalState, setModalState] = useState(null)
  const [allDestinations, setAllDestinations] = useState([])
  const [allCategories, setAllCategories] = useState([])
  const [websiteSettings, setWebsiteSettings] = useState(defaultWebsiteSettings)
  const [settingsLoading, setSettingsLoading] = useState(true)
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)

  const showToast = msg => {
    setToast(msg)
    setTimeout(() => setToast(''), 3500)
  }

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed(prev => {
      const next = !prev
      localStorage.setItem('todaycabs-admin-collapsed', next ? '1' : '0')
      return next
    })
  }

  const loadDashboard = useCallback(() => {
    if (!token) return
    setDashboardLoading(true)
    setDashboardError('')
    apiFetch('/api/admin/dashboard', { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        setDashboard(data.data)
        setDashboardLoading(false)
      })
      .catch(() => {
        setDashboard(null)
        setDashboardError('Unable to load dashboard data. Please refresh and try again.')
        setDashboardLoading(false)
      })
  }, [token])

  const loadLookups = useCallback(() => {
    if (!token) return
    apiFetch('/api/destinations?region=India')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => setAllDestinations(d.data || []))
      .catch(() => {})
    apiFetch('/api/categories')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => setAllCategories(d.data || []))
      .catch(() => {})
  }, [token])

  const loadResource = useCallback((section, targetPage, q, statusVal) => {
    const resource = resourceMap[section]
    if (!resource || !token) return
    setLoading(true)
    const params = new URLSearchParams({ per_page: '8', page: String(targetPage) })
    if (q.trim()) params.set('q', q.trim())
    if (statusVal) params.set('status', statusVal)
    apiFetch(`/api/admin/${resource}?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        setRecords(data.data || [])
        setMeta({
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          total: data.total || 0,
          per_page: data.per_page || 8,
        })
        setResourceError('')
        setLoading(false)
      })
      .catch(() => {
        setResourceError('Unable to load records')
        setLoading(false)
      })
  }, [token])

  const loadSettings = useCallback(() => {
    if (!token) return
    setSettingsLoading(true)
    apiFetch('/api/admin/settings', {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        setWebsiteSettings(current => ({ ...current, ...(data.data || {}) }))
        setSettingsLoading(false)
      })
      .catch(() => setSettingsLoading(false))
  }, [token])

  useEffect(() => {
    loadDashboard()
    loadLookups()
    loadSettings()
  }, [loadDashboard, loadLookups, loadSettings])

  useEffect(() => {
    if (active !== 'Dashboard' && resourceMap[active]) {
      loadResource(active, page, searchQ, statusFilter)
    }
  }, [active, page, searchQ, statusFilter, loadResource])

  const switchTab = tab => {
    setModalState(null)
    setActive(tab)
    setPage(1)
    setSearchQ('')
    setStatusFilter('')
    setMobileNavOpen(false)
    setProfileMenuOpen(false)
    setSearchParams(tab === 'Dashboard' ? {} : { tab })
  }

  const saveWebsiteSettings = async event => {
    event.preventDefault()
    setSettingsSaving(true)
    try {
      const response = await apiFetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(websiteSettings),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to save website settings')
      setWebsiteSettings(current => ({ ...current, ...(data.data || {}) }))
      refreshCms()
      showToast('Homepage settings updated.')
    } catch (error) {
      showToast(error.message)
    } finally {
      setSettingsSaving(false)
    }
  }

  const deleteRecord = async id => {
    const resource = resourceMap[active]
    if (!resource || !token) return
    const response = await apiFetch(`/api/admin/${resource}/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
    if (response.ok) {
      showToast('Record deleted.')
      setPendingDelete(null)
      loadResource(active, page, searchQ, statusFilter)
      loadDashboard()
    } else {
      setPendingDelete(null)
      showToast('Unable to delete this record.')
    }
  }

  const quickToggle = async (resource, id, patch, msg) => {
    if (!token) return
    const response = await apiFetch(`/api/admin/${resource}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, Accept: 'application/json' },
      body: JSON.stringify(patch),
    })
    if (response.ok) {
      showToast(msg)
      loadResource(active, page, searchQ, statusFilter)
      loadDashboard()
    }
  }

  const exportFilteredRecords = async () => {
    const resource = resourceMap[active]
    if (!token || !['bookings', 'customers', 'enquiries'].includes(resource)) return

    setExporting(true)
    try {
      const params = new URLSearchParams()
      if (searchQ.trim()) params.set('q', searchQ.trim())
      if (statusFilter) params.set('status', statusFilter)
      const response = await apiFetch(`/api/admin/exports/${resource}?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'text/csv' },
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.message || 'Unable to export records.')
      }

      const blob = await response.blob()
      const filename = response.headers.get('content-disposition')?.match(/filename="?([^";]+)"?/i)?.[1]
        || `todaycabs-${resource}.csv`
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      showToast('Filtered records exported.')
    } catch (error) {
      showToast(error.message)
    } finally {
      setExporting(false)
    }
  }

  if (!token || !user?.is_admin) {
    return (
      <main className="admin-login-page">
        <div className="admin-login-card">
          <Link className="admin-login-brand" to="/"><img src="/todaycabs-logo.png" alt="TodayCabs" /></Link>
          <p className="kicker">ADMIN ACCESS REQUIRED</p>
          <h1>Sign in to Admin Portal</h1>
          <p className="admin-login-copy">Authenticate with an administrator account to manage India destinations, packages, activities, bookings and enquiries.</p>
          <Link className="generic-action" to="/admin/login">Go to Admin Login</Link>
        </div>
      </main>
    )
  }

  const bookingStatus = dashboard?.booking_status || { confirmed: 0, pending: 0, cancelled: 0 }
  const totalBookingsForBar = Math.max(1, bookingStatus.confirmed + bookingStatus.pending + bookingStatus.cancelled)

  const getNavBadge = label => {
    if (!dashboard) return null
    if (label === 'Enquiries' && dashboard.new_enquiries > 0) return { count: dashboard.new_enquiries, tone: 'hot' }
    if (label === 'Bookings' && bookingStatus.pending > 0) return { count: bookingStatus.pending, tone: 'warn' }
    if (label === 'Reviews' && dashboard.pending_reviews > 0) return { count: dashboard.pending_reviews, tone: 'warn' }
    if (label === 'Newsletter' && dashboard.subscribers > 0) return { count: dashboard.subscribers, tone: 'muted' }
    return null
  }

  const renderTableRows = () => {
    if (active === 'Tour Packages') {
      return (
        <table className="admin-real-table">
          <thead>
            <tr><th>Package</th><th>Destination</th><th>Duration</th><th>Price</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {records.map(row => (
              <tr key={row.id}>
                <td data-label="Package">
                  <div className="admin-thumb-cell">
                    {row.cover_image && <img src={row.cover_image} alt={row.title} />}
                    <div><strong>{row.title}</strong><small>{row.location} • {(row.itineraries?.length || 0)} days</small></div>
                  </div>
                </td>
                <td data-label="Destination">{row.destination?.name || 'India'} <small>{row.category?.name || ''}</small></td>
                <td data-label="Duration">{row.duration_days}D</td>
                <td data-label="Price"><strong>₹{Number(row.price).toLocaleString('en-IN')}</strong><small>★ {row.rating}</small></td>
                <td data-label="Status">
                  <button type="button" className="admin-status-trigger" onClick={() => quickToggle('packages', row.id, { is_active: !row.is_active }, 'Package status updated.')}>
                    <AdminStatusBadge tone={row.is_active ? 'success' : 'warning'}>
                      {row.is_active ? 'Active' : 'Hidden'}
                    </AdminStatusBadge>
                  </button>
                </td>
                <td data-label="Actions" className="admin-td-actions">
                  <AdminButton variant="ghost" icon="edit" onClick={() => setModalState({ section: active, record: row })}>Edit</AdminButton>
                  <AdminButton variant="dangerGhost" onClick={() => setPendingDelete(row)}>Delete</AdminButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }

    if (active === 'Activities') {
      return (
        <table className="admin-real-table">
          <thead>
            <tr><th>Activity</th><th>Destination</th><th>Price</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {records.map(row => (
              <tr key={row.id}>
                <td data-label="Activity">
                  <div className="admin-thumb-cell">
                    {row.image && <img src={row.image} alt={row.name} />}
                    <div><strong>{row.name}</strong><small>{row.slug}</small></div>
                  </div>
                </td>
                <td data-label="Destination">{row.destination?.name || 'India'}</td>
                <td data-label="Price"><strong>₹{Number(row.price || 0).toLocaleString('en-IN')}</strong></td>
                <td data-label="Status">
                  <button type="button" className="admin-status-trigger" onClick={() => quickToggle('activities', row.id, { is_active: !row.is_active }, 'Activity updated.')}>
                    <AdminStatusBadge tone={row.is_active ? 'success' : 'warning'}>
                      {row.is_active ? 'Active' : 'Hidden'}
                    </AdminStatusBadge>
                  </button>
                </td>
                <td data-label="Actions" className="admin-td-actions">
                  <AdminButton variant="ghost" icon="edit" onClick={() => setModalState({ section: active, record: row })}>Edit</AdminButton>
                  <AdminButton variant="dangerGhost" onClick={() => setPendingDelete(row)}>Delete</AdminButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }

    if (active === 'Bookings') {
      return (
        <table className="admin-real-table">
          <thead>
            <tr><th>Reference</th><th>Customer</th><th>Trip / Activity</th><th>Date &amp; Guests</th><th>Amount &amp; Payment</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {records.map(row => (
              <tr key={row.id}>
                <td data-label="Reference"><strong>{row.booking_reference}</strong><small>{String(row.created_at).slice(0, 10)}</small></td>
                <td data-label="Customer"><strong>{row.customer_name}</strong><small>{row.customer_phone}</small></td>
                <td data-label="Trip">{row.package?.title || row.activity?.name || 'India Trip'}<small>{row.variant}</small></td>
                <td data-label="Date">{String(row.travel_date).slice(0, 10)}<small>{row.adults}A, {row.children}C ({row.travellers?.length || 0} saved)</small></td>
                <td data-label="Amount"><strong>₹{Number(row.total).toLocaleString('en-IN')}</strong><small>{String(row.payment_method || 'upi').toUpperCase()} • {row.payment_status}</small></td>
                <td data-label="Status"><AdminStatusBadge tone={row.status === 'confirmed' ? 'success' : row.status === 'cancelled' ? 'danger' : 'warning'}>{row.status}</AdminStatusBadge></td>
                <td data-label="Actions" className="admin-td-actions">
                  <AdminButton variant="ghost" icon="edit" onClick={() => setModalState({ section: active, record: row })}>Manage</AdminButton>
                  <AdminButton variant="dangerGhost" onClick={() => setPendingDelete(row)}>Delete</AdminButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }

    if (active === 'Enquiries') {
      return (
        <table className="admin-real-table">
          <thead>
            <tr><th>Lead</th><th>Contact</th><th>Destination</th><th>Travel date</th><th>Mode &amp; Assigned</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {records.map(row => (
              <tr key={row.id}>
                <td data-label="Lead"><strong>{row.name}</strong><small>{row.travellers ? `${row.travellers} travellers` : 'India enquiry'}</small></td>
                <td data-label="Contact">{row.phone}<small>{row.email || 'No email'}</small></td>
                <td data-label="Destination">{row.destination || 'India'}</td>
                <td data-label="Travel date">{row.travel_date ? String(row.travel_date).slice(0, 10) : 'Not specified'}</td>
                <td data-label="Assigned">{row.mode}<small>{row.assignment || 'Unassigned'}</small></td>
                <td data-label="Status"><AdminStatusBadge tone={row.status === 'new' ? 'warning' : row.status === 'closed' ? 'neutral' : 'success'}>{row.status}</AdminStatusBadge></td>
                <td data-label="Actions" className="admin-td-actions">
                  <AdminButton variant="ghost" icon="edit" onClick={() => setModalState({ section: active, record: row })}>Manage CRM</AdminButton>
                  <AdminButton variant="dangerGhost" onClick={() => setPendingDelete(row)}>Delete</AdminButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }

    if (active === 'Destinations') {
      return (
        <table className="admin-real-table">
          <thead>
            <tr><th>Destination</th><th>Best Time</th><th>Catalog</th><th>Featured</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {records.map(row => (
              <tr key={row.id}>
                <td data-label="Destination">
                  <div className="admin-thumb-cell">
                    {row.hero_image && <img src={row.hero_image} alt={row.name} />}
                    <div><strong>{row.name}</strong><small>{row.region} • {row.slug}</small></div>
                  </div>
                </td>
                <td data-label="Best Time">{row.best_time || 'Oct–Mar'}</td>
                <td data-label="Catalog">{row.packages_count ?? 0} packages • {row.activities_count ?? 0} activities</td>
                <td data-label="Featured"><AdminStatusBadge tone={row.is_featured ? 'success' : 'neutral'}>{row.is_featured ? 'Featured' : 'Standard'}</AdminStatusBadge></td>
                <td data-label="Actions" className="admin-td-actions">
                  <AdminButton variant="ghost" icon="edit" onClick={() => setModalState({ section: active, record: row })}>Edit</AdminButton>
                  <AdminButton variant="dangerGhost" onClick={() => setPendingDelete(row)}>Delete</AdminButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }

    if (active === 'Customers') {
      return (
        <table className="admin-real-table">
          <thead>
            <tr><th>Customer</th><th>Email</th><th>Phone</th><th>Bookings</th><th>Joined</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {records.map(row => (
              <tr key={row.id}>
                <td data-label="Customer"><strong>{row.name}</strong></td>
                <td data-label="Email">{row.email}</td>
                <td data-label="Phone">{row.phone || '—'}</td>
                <td data-label="Bookings"><AdminStatusBadge tone="success">{row.bookings_count ?? 0} bookings</AdminStatusBadge></td>
                <td data-label="Joined">{String(row.created_at).slice(0, 10)}</td>
                <td data-label="Actions" className="admin-td-actions">
                  <AdminButton variant="ghost" icon="edit" onClick={() => setModalState({ section: active, record: row })}>Manage</AdminButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }

    if (active === 'Newsletter') {
      return (
        <table className="admin-real-table">
          <thead>
            <tr><th>Email Address</th><th>Status</th><th>Subscribed On</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {records.map(row => (
              <tr key={row.id}>
                <td data-label="Email"><strong>{row.email}</strong></td>
                <td data-label="Status">
                  <button type="button" className="admin-status-trigger" onClick={() => quickToggle('subscribers', row.id, { is_active: !row.is_active }, 'Subscriber status updated.')}>
                    <AdminStatusBadge tone={row.is_active ? 'success' : 'warning'}>
                      {row.is_active ? 'Subscribed' : 'Paused'}
                    </AdminStatusBadge>
                  </button>
                </td>
                <td data-label="Date">{String(row.created_at || '').slice(0, 10) || '—'}</td>
                <td data-label="Actions" className="admin-td-actions">
                  <AdminButton variant="dangerGhost" onClick={() => setPendingDelete(row)}>Remove</AdminButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }

    return (
      <table className="admin-real-table">
        <thead>
          <tr><th>Name / Title</th><th>Details</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {records.map(row => (
            <tr key={row.id}>
              <td data-label="Name"><strong>{row.title || row.name || row.code || row.question}</strong><small>{row.slug || row.section || ''}</small></td>
              <td data-label="Details">
                {active === 'Coupons' && `${row.discount_type} (${row.discount_value}) • Min ₹${row.minimum_amount} • Used ${row.used_count || 0}${row.show_in_banner ? ' • Sale strip' : ''}`}
                {active === 'Reviews' && `★ ${row.rating} — ${row.comment} (${row.package?.title || ''})`}
                {active === 'Blogs' && row.excerpt}
                {active === 'FAQs' && row.answer}
                {active === 'Categories' && `${row.icon || ''} • ${row.packages_count ?? 0} packages`}
                {active === 'Banners' && `Link: ${row.link || '/'}`}
                {active === 'Testimonials' && `${row.trip || 'India trip'} • ${row.text}`}
              </td>
              <td data-label="Status">
                <AdminStatusBadge tone={row.is_active || row.is_published || row.status === 'published' ? 'success' : 'warning'}>
                  {row.status || (row.is_published !== undefined ? (row.is_published ? 'Published' : 'Hidden') : (row.is_active ? 'Active' : 'Inactive'))}
                </AdminStatusBadge>
              </td>
              <td data-label="Actions" className="admin-td-actions">
                <AdminButton variant="ghost" icon="edit" onClick={() => setModalState({ section: active, record: row })}>Edit</AdminButton>
                <AdminButton variant="dangerGhost" onClick={() => setPendingDelete(row)}>Delete</AdminButton>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )
  }

  const shellClass = [
    'admin-shell',
    sidebarCollapsed ? 'collapsed' : '',
    modalState ? 'admin-editor-open' : '',
  ].filter(Boolean).join(' ')

  return (
    <div className={shellClass}>
      {mobileNavOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={mobileNavOpen ? 'admin-sidebar mobile-open' : 'admin-sidebar'}>
        <div className="admin-sidebar-top">
          <Link className="admin-brand" to="/" title="Back to storefront">
            <img src={cmsSettings.logo || '/todaycabs-logo.png'} alt={cmsSettings.site_name || 'TodayCabs'} />
          </Link>
          <button
            type="button"
            className="admin-collapse-btn"
            onClick={toggleSidebarCollapse}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Icon name="sidebar" size={16} />
          </button>
          <button
            type="button"
            className="admin-mobile-close-btn"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          {navItems.map(([label, icon, group], index) => {
            const badge = getNavBadge(label)
            return (
              <div className="admin-nav-item" key={label}>
                {(index === 0 || navItems[index - 1][2] !== group) && (
                  <span className="admin-nav-label">{group}</span>
                )}
                <button
                  type="button"
                  className={active === label ? 'active' : ''}
                  onClick={() => switchTab(label)}
                  title={sidebarCollapsed ? label : undefined}
                  aria-current={active === label ? 'page' : undefined}
                >
                  <Icon name={icon} size={18} />
                  <span className="admin-nav-text">{label}</span>
                  {badge && <em className={`admin-nav-badge ${badge.tone}`}>{badge.count}</em>}
                </button>
              </div>
            )
          })}
        </nav>

        <div className="admin-user">
          <div className="admin-avatar">{user.name?.slice(0, 2).toUpperCase() || 'TC'}</div>
          <div className="admin-user-meta">
            <strong>{user.name}</strong>
            <span>Administrator</span>
          </div>
          <button
            type="button"
            className="admin-logout-icon-btn"
            title="Sign out"
            aria-label="Sign out"
            onClick={async () => { await logout(); navigate('/admin/login') }}
          >
            <Icon name="logout" size={16} />
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button type="button" className="admin-mobile-toggle" onClick={() => setMobileNavOpen(v => !v)} aria-label="Open menu">
              <Icon name="menu" size={20} />
            </button>
            <div className="admin-topbar-title">
              <div className="admin-breadcrumb">
                <span>ADMIN WORKSPACE</span>
              </div>
            </div>
          </div>

          <div className="admin-actions">
            <button
              type="button"
              className="admin-notify-pill"
              onClick={() => switchTab('Enquiries')}
              title="New Enquiries"
            >
              <Icon name="bell" size={16} />
              <span className="admin-hide-sm">Leads</span>
              {(dashboard?.new_enquiries || 0) > 0 && <em>{dashboard.new_enquiries}</em>}
            </button>
            <Link className="admin-view-site" to="/">
              <span className="admin-hide-sm">Storefront</span>
              <Icon name="external" size={14} />
            </Link>
            <div className="admin-profile-wrap">
              <button
                type="button"
                className="admin-profile-btn"
                onClick={() => setProfileMenuOpen(o => !o)}
                aria-expanded={profileMenuOpen}
              >
                <span className="admin-profile-dot">{user.name?.slice(0, 2).toUpperCase() || 'TC'}</span>
                <span className="admin-hide-md">{user.name?.split(' ')[0]}</span>
                <Icon name="chevronDown" size={14} />
              </button>
              {profileMenuOpen && (
                <div className="admin-profile-dropdown" onMouseLeave={() => setProfileMenuOpen(false)}>
                  <div className="admin-profile-dropdown-head">
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </div>
                  <button type="button" onClick={() => { setProfileModalOpen(true); setProfileMenuOpen(false) }}><Icon name="user" size={14} /> Admin profile</button>
                  <button type="button" onClick={() => switchTab('Website Settings')}><Icon name="settings" size={14} /> Website Settings</button>
                  <button type="button" onClick={() => switchTab('CMS')}><Icon name="layers" size={14} /> Complete CMS</button>
                  <button type="button" className="danger" onClick={async () => { await logout(); navigate('/admin/login') }}>
                    <Icon name="logout" size={14} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {toast && <div className="admin-toast" role="status">{toast}</div>}

        {active === 'CMS' ? (
          <section className="admin-content-page">
            <AdminPageHeader eyebrow="CONTENT MANAGEMENT" title="Website CMS" description="Manage global branding, header/footer menus, static pages, homepage sections and media." />
            <CmsManager token={token} onToast={showToast} />
          </section>
        ) : active === 'Website Settings' ? (
          <section className="admin-content-page">
            <AdminPageHeader
              eyebrow="CONTENT & MARKETING"
              title="Website settings"
              description="Manage homepage hero copy, section headings and trust statistics shown on your storefront."
            />
            <div className="admin-settings-card">
              <form className="admin-settings-form" onSubmit={saveWebsiteSettings}>
                {settingsLoading && <LoadingStatus label="Loading saved settings..." />}
                <div className="admin-settings-group">
                  <h3>Hero banner content</h3>
                  <label>Hero badge<input required value={websiteSettings.hero_badge} onChange={e => setWebsiteSettings({ ...websiteSettings, hero_badge: e.target.value })} /></label>
                  <label>Hero title<input required value={websiteSettings.hero_title} onChange={e => setWebsiteSettings({ ...websiteSettings, hero_title: e.target.value })} /></label>
                  <label className="full-span">Hero subtitle<textarea rows={2} required value={websiteSettings.hero_subtitle} onChange={e => setWebsiteSettings({ ...websiteSettings, hero_subtitle: e.target.value })} /></label>
                </div>
                <div className="admin-settings-group">
                  <h3>Trust strip statistics</h3>
                  <label>Happy travellers<input required value={websiteSettings.trust_travellers} onChange={e => setWebsiteSettings({ ...websiteSettings, trust_travellers: e.target.value })} /></label>
                  <label>Travellers caption<input value={websiteSettings.trust_travellers_label || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, trust_travellers_label: e.target.value })} /></label>
                  <label>States covered<input required value={websiteSettings.trust_states} onChange={e => setWebsiteSettings({ ...websiteSettings, trust_states: e.target.value })} /></label>
                  <label>States caption<input value={websiteSettings.trust_states_label || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, trust_states_label: e.target.value })} /></label>
                  <label>Guest rating<input required value={websiteSettings.trust_rating} onChange={e => setWebsiteSettings({ ...websiteSettings, trust_rating: e.target.value })} /></label>
                  <label>Rating caption<input value={websiteSettings.trust_rating_label || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, trust_rating_label: e.target.value })} /></label>
                  <label>Support label<input required value={websiteSettings.trust_support} onChange={e => setWebsiteSettings({ ...websiteSettings, trust_support: e.target.value })} /></label>
                  <label>Support caption<input value={websiteSettings.trust_support_label || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, trust_support_label: e.target.value })} /></label>
                </div>
                <div className="admin-settings-group">
                  <h3>Homepage section copy</h3>
                  <label>Packages kicker<input value={websiteSettings.home_packages_kicker || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, home_packages_kicker: e.target.value })} /></label>
                  <label>Packages title<input value={websiteSettings.home_packages_title || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, home_packages_title: e.target.value })} /></label>
                  <label>Collections kicker<input value={websiteSettings.home_collections_kicker || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, home_collections_kicker: e.target.value })} /></label>
                  <label>Collections title<input value={websiteSettings.home_collections_title || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, home_collections_title: e.target.value })} /></label>
                  <label>Trip support kicker<input value={websiteSettings.home_support_kicker || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, home_support_kicker: e.target.value })} /></label>
                  <label>Trip support title<input value={websiteSettings.home_support_title || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, home_support_title: e.target.value })} /></label>
                  <label className="full-span">Trip support intro<textarea rows={2} value={websiteSettings.home_support_intro || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, home_support_intro: e.target.value })} /></label>
                  <label>Trip support CTA<input value={websiteSettings.home_support_cta || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, home_support_cta: e.target.value })} /></label>
                  <label>FAQ kicker<input value={websiteSettings.home_faqs_kicker || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, home_faqs_kicker: e.target.value })} /></label>
                  <label>FAQ title<input value={websiteSettings.home_faqs_title || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, home_faqs_title: e.target.value })} /></label>
                  <label>FAQ subtitle<input value={websiteSettings.home_faqs_subtitle || ''} onChange={e => setWebsiteSettings({ ...websiteSettings, home_faqs_subtitle: e.target.value })} /></label>
                </div>
                <div className="admin-settings-actions">
                  <AdminButton variant="primary" type="submit" disabled={settingsLoading || settingsSaving}>
                    {settingsSaving ? 'Saving...' : 'Save homepage settings'}
                  </AdminButton>
                </div>
              </form>
            </div>
          </section>
        ) : active !== 'Dashboard' ? (
          <section className="admin-content-page">
            <AdminPageHeader
              eyebrow={active.toUpperCase()}
              title={active}
              description={sectionDescriptions[active]}
              actions={
                creatableSections.includes(active) && (
                  <AdminButton variant="primary" icon="plus" onClick={() => setModalState({ section: active, record: null })}>
                    Add {active === 'Tour Packages' ? 'Package' : active.slice(0, -1)}
                  </AdminButton>
                )
              }
            />
            <div className="admin-table-card">
              <div className="admin-table-head">
                <div className="admin-table-title">
                  <p>DATA LIST</p>
                  <h2>Records<span>{meta.total}</span></h2>
                </div>
                <div className="admin-head-controls">
                  {['bookings', 'customers', 'enquiries'].includes(resourceMap[active]) && (
                    <AdminButton variant="secondary" disabled={exporting} onClick={exportFilteredRecords}>
                      {exporting ? 'Exporting...' : 'Export CSV'}
                    </AdminButton>
                  )}
                  {statusFiltersBySection[active] && (
                    <AdminFilterPills
                      options={statusFiltersBySection[active]}
                      value={statusFilter}
                      onChange={val => { setStatusFilter(val); setPage(1) }}
                    />
                  )}
                  <input
                    className="admin-search-input"
                    value={searchQ}
                    onChange={e => { setSearchQ(e.target.value); setPage(1) }}
                    placeholder={`Search ${active.toLowerCase()}...`}
                  />
                </div>
              </div>

              {resourceError && <p className="admin-login-error">{resourceError}</p>}

              {loading ? (
                <div className="admin-table-scroll">
                  <SkeletonTable rows={8} columns={tableColumnCounts[active] || 4} />
                </div>
              ) : records.length === 0 ? (
                <AdminEmptyState
                  title={`No ${active.toLowerCase()} found`}
                  description="Try clearing your search or add a new record to get started."
                />
              ) : (
                <div className="admin-table-scroll">{renderTableRows()}</div>
              )}

              <div className="admin-table-footer">
                <Pagination
                  currentPage={meta.current_page}
                  lastPage={meta.last_page}
                  total={meta.total}
                  perPage={meta.per_page}
                  onPageChange={setPage}
                  itemLabel={active.toLowerCase()}
                />
              </div>
            </div>
          </section>
        ) : (
          <section className="admin-content-page">
            <AdminPageHeader
              eyebrow="TODAYCABS CONTROL CENTRE"
              title={`Welcome back, ${user.name?.split(' ')[0] || 'Admin'}`}
              description="Monitor bookings, leads, CMS content and your India travel catalogue from one focused workspace."
              actions={
                <>
                  <AdminButton variant="secondary" icon="layers" onClick={() => switchTab('CMS')}>Website CMS</AdminButton>
                  <AdminButton variant="secondary" icon="box" onClick={() => switchTab('Tour Packages')}>Manage packages</AdminButton>
                  <AdminButton variant="primary" icon="mail" onClick={() => switchTab('Enquiries')}>View enquiries</AdminButton>
                </>
              }
            />
            {dashboardLoading && <LoadingStatus label="Loading dashboard..." />}
            {dashboardError && <p className="admin-login-error" role="alert">{dashboardError}</p>}
            <section className="dashboard-metrics" aria-label="Business overview">
              <article onClick={() => switchTab('Bookings')} role="button" tabIndex={0}>
                <span className="dashboard-metric-icon orange">₹</span>
                <div>
                  <p>Total revenue</p>
                  <strong>{dashboardLoading ? <Skeleton variant="line" className="dashboard-metric-value-skeleton" /> : dashboardError ? '—' : `₹${Number(dashboard?.total_revenue || 0).toLocaleString('en-IN')}`}</strong>
                  <small>{dashboardLoading ? <Skeleton variant="line" className="dashboard-metric-copy-skeleton" /> : dashboardError ? 'Data unavailable' : `₹${Number(dashboard?.paid_revenue || 0).toLocaleString('en-IN')} paid online`}</small>
                </div>
              </article>
              <article onClick={() => switchTab('Bookings')} role="button" tabIndex={0}>
                <span className="dashboard-metric-icon blue"><Icon name="ticket" size={19} /></span>
                <div>
                  <p>Total bookings</p>
                  <strong>{dashboardLoading ? <Skeleton variant="line" className="dashboard-metric-value-skeleton" /> : dashboardError ? '—' : dashboard?.bookings ?? 0}</strong>
                  <small>{dashboardLoading ? <Skeleton variant="line" className="dashboard-metric-copy-skeleton" /> : dashboardError ? 'Data unavailable' : `${bookingStatus.confirmed} confirmed • ${bookingStatus.pending} pending`}</small>
                </div>
              </article>
              <article onClick={() => switchTab('Tour Packages')} role="button" tabIndex={0}>
                <span className="dashboard-metric-icon green"><Icon name="map" size={19} /></span>
                <div>
                  <p>India catalogue</p>
                  <strong>{dashboardLoading ? <Skeleton variant="line" className="dashboard-metric-value-skeleton" /> : dashboardError ? '—' : `${dashboard?.active_packages ?? 0} tours`}</strong>
                  <small>{dashboardLoading ? <Skeleton variant="line" className="dashboard-metric-copy-skeleton" /> : dashboardError ? 'Data unavailable' : `${dashboard?.activities ?? 0} activities across ${dashboard?.destinations ?? 12} states`}</small>
                </div>
              </article>
              <article onClick={() => switchTab('Enquiries')} role="button" tabIndex={0}>
                <span className="dashboard-metric-icon purple"><Icon name="mail" size={19} /></span>
                <div>
                  <p>New enquiries</p>
                  <strong>{dashboardLoading ? <Skeleton variant="line" className="dashboard-metric-value-skeleton" /> : dashboardError ? '—' : dashboard?.new_enquiries ?? 0}</strong>
                  <small>{dashboardLoading ? <Skeleton variant="line" className="dashboard-metric-copy-skeleton" /> : dashboardError ? 'Data unavailable' : `${dashboard?.customers ?? 0} registered customers`}</small>
                </div>
              </article>
            </section>

            <section className="admin-quick-stats-strip" aria-label="Content and marketing overview">
              <button type="button" onClick={() => switchTab('Newsletter')}><span>Subscribers</span><strong>{dashboardLoading ? <Skeleton variant="line" className="dashboard-quick-stat-skeleton" /> : dashboardError ? '—' : dashboard?.subscribers ?? 0}</strong></button>
              <button type="button" onClick={() => switchTab('Blogs')}><span>Travel Guides</span><strong>{dashboardLoading ? <Skeleton variant="line" className="dashboard-quick-stat-skeleton" /> : dashboardError ? '—' : dashboard?.blogs ?? 0}</strong></button>
              <button type="button" onClick={() => switchTab('Reviews')}><span>Reviews</span><strong>{dashboardLoading ? <Skeleton variant="line" className="dashboard-quick-stat-skeleton" /> : dashboardError ? '—' : dashboard?.reviews ?? 0}</strong></button>
              <button type="button" onClick={() => switchTab('Coupons')}><span>Active Coupons</span><strong>{dashboardLoading ? <Skeleton variant="line" className="dashboard-quick-stat-skeleton" /> : dashboardError ? '—' : dashboard?.coupons ?? 0}</strong></button>
            </section>

            <section className="dashboard-insights">
              <article className="dashboard-panel dashboard-booking-panel">
                <div className="dashboard-panel-heading">
                  <div><p>Booking health</p><h2>Order status</h2><span>Current reservation breakdown</span></div>
                </div>
                <div className="dashboard-booking-health">
                  <div className="dashboard-status-list">
                    <div>
                      <i className="confirmed"></i>
                      <span>Confirmed</span>
                      <div className="dashboard-status-bar"><b style={{ width: `${Math.round((bookingStatus.confirmed / totalBookingsForBar) * 100)}%`, background: '#16a34a' }} /></div>
                      <strong>{bookingStatus.confirmed}</strong>
                    </div>
                    <div>
                      <i className="pending"></i>
                      <span>Pending</span>
                      <div className="dashboard-status-bar"><b style={{ width: `${Math.round((bookingStatus.pending / totalBookingsForBar) * 100)}%`, background: '#d97706' }} /></div>
                      <strong>{bookingStatus.pending}</strong>
                    </div>
                    <div>
                      <i className="cancelled"></i>
                      <span>Cancelled</span>
                      <div className="dashboard-status-bar"><b style={{ width: `${Math.round((bookingStatus.cancelled / totalBookingsForBar) * 100)}%`, background: '#dc2626' }} /></div>
                      <strong>{bookingStatus.cancelled}</strong>
                    </div>
                  </div>
                </div>
              </article>
            </section>

            <section className="dashboard-insights dashboard-bottom">
              <article className="dashboard-panel dashboard-recent-panel">
                <div className="dashboard-panel-heading">
                  <div><p>Recent activity</p><h2>Latest bookings</h2><span>Most recent reservations across your store</span></div>
                  <button type="button" onClick={() => switchTab('Bookings')}>View all →</button>
                </div>
                <div className="dashboard-recent-table">
                  <div className="dashboard-recent-row dashboard-recent-head"><span>Booking</span><span>Customer</span><span>Trip / activity</span><span>Amount</span><span>Status</span></div>
                  {(dashboard?.recent_bookings || []).slice(0, 5).map(booking => (
                    <button type="button" className="dashboard-recent-row" key={booking.id} onClick={() => switchTab('Bookings')}>
                      <span><strong>{booking.booking_reference}</strong><small>{String(booking.travel_date).slice(0, 10)}</small></span>
                      <span>{booking.customer_name}</span>
                      <span>{booking.package?.title || booking.activity?.name || 'India Trip'}</span>
                      <strong>₹{Number(booking.total).toLocaleString('en-IN')}</strong>
                      <span><i className={`dashboard-status ${booking.status}`}>{booking.status}</i></span>
                    </button>
                  ))}
                  {(dashboard?.recent_bookings || []).length === 0 && <p className="dashboard-empty">No recent bookings to show.</p>}
                </div>
              </article>

              <article className="dashboard-panel dashboard-leads-panel">
                <div className="dashboard-panel-heading">
                  <div><p>Lead inbox</p><h2>New enquiries</h2><span>Traveller requests that need attention</span></div>
                  <button type="button" onClick={() => switchTab('Enquiries')}>View all →</button>
                </div>
                <div className="dashboard-lead-list">
                  {(dashboard?.recent_enquiries || []).slice(0, 5).map(item => (
                    <button type="button" key={item.id} onClick={() => switchTab('Enquiries')}>
                      <span>{item.name.split(' ').map(part => part[0]).join('').slice(0, 2)}</span>
                      <div><strong>{item.name}</strong><small>{item.destination || 'India'} • {item.mode}</small></div>
                      <i className={item.status === 'new' ? 'new' : ''}>{item.status}</i>
                    </button>
                  ))}
                  {(dashboard?.recent_enquiries || []).length === 0 && <p className="dashboard-empty">No new enquiries to show.</p>}
                </div>
              </article>
            </section>
          </section>
        )}
      </main>

      {profileModalOpen && (
        <AdminProfileModal
          open={profileModalOpen}
          user={user}
          token={token}
          onClose={() => setProfileModalOpen(false)}
          onSaved={updatedUser => {
            saveAuth(token, updatedUser)
            setProfileModalOpen(false)
            showToast('Admin profile updated.')
          }}
        />
      )}

      {modalState && (
        <AdminResourceModal
          open={true}
          section={modalState.section}
          resource={resourceMap[modalState.section]}
          record={modalState.record}
          destinations={allDestinations}
          categories={allCategories}
          token={token}
          onClose={() => setModalState(null)}
          onRecordUpdated={() => {
            loadResource(active, page, searchQ, statusFilter)
            loadDashboard()
          }}
          onSaved={msg => {
            setModalState(null)
            showToast(msg)
            loadResource(active, page, searchQ, statusFilter)
            loadDashboard()
            loadLookups()
          }}
        />
      )}

      <AdminConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete record?"
        description={`This will permanently delete ${pendingDelete?.title || pendingDelete?.name || pendingDelete?.email || pendingDelete?.booking_reference || 'this record'}.`}
        confirmLabel="Delete permanently"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteRecord(pendingDelete.id)}
      />
    </div>
  )
}
