import { useEffect, useState } from 'react'
import { AdminButton, AdminConfirmDialog, AdminFormSection, AdminStatusBadge, AdminSummaryGrid } from './AdminUI'
import { MediaUrlField } from './MediaPickerModal'
import Icon from './Icon'
import { apiFetch } from '../utils/api'

function toLines(val) {
  if (Array.isArray(val)) return val.join('\n')
  return val || ''
}

function linesToList(value) {
  return String(value || '').split(/\r?\n/).map(item => item.trim()).filter(Boolean)
}

const emptyTransfersInfo = {
  summary: '',
  pickup: '',
  drop: '',
  vehicle: '',
  airport_transfer: '',
  railway_transfer: '',
  local_sightseeing: '',
  private_cab: '',
  shared_transfer: '',
  notes: '',
}

const packagePolicyKeys = ['confirmation', 'refund', 'cancellation', 'payment', 'child', 'modification', 'conditions']

function getInitialForm(section, record, destinations, categories) {
  if (record) {
    const form = {
      ...record,
      highlights: Array.isArray(record.highlights) ? record.highlights.join(', ') : (record.highlights || ''),
      inclusions: toLines(record.inclusions),
      exclusions: toLines(record.exclusions),
      starts_at: record.starts_at ? String(record.starts_at).slice(0, 10) : '',
      expires_at: record.expires_at ? String(record.expires_at).slice(0, 10) : '',
      follow_up_at: record.follow_up_at ? String(record.follow_up_at).slice(0, 16) : '',
    }
    if (section === 'Tour Packages') {
      form.stay_options = Array.isArray(record.stay_options)
        ? record.stay_options.map(option => ({ ...option, amenities: toLines(option.amenities) }))
        : []
      form.transfers_info = {
        ...emptyTransfersInfo,
        ...(record.transfers_info || {}),
        notes: toLines(record.transfers_info?.notes),
      }
      form.know_before_you_go = toLines(record.know_before_you_go)
      form.policies = Object.fromEntries(
        packagePolicyKeys.map(key => [key, toLines(record.policies?.[key])])
      )
    }
    return form
  }
  switch (section) {
    case 'Destinations':
      return { name: '', slug: '', region: 'India', best_time: 'October to March', hero_image: '', overview: '', short_description: '', meta_title: '', meta_description: '', meta_keywords: '', canonical_url: '', og_image: '', sort_order: 0, is_indexable: true, is_featured: true, is_active: true }
    case 'Categories':
      return { name: '', slug: '', icon: '✦', description: '', image: '', sort_order: 0, is_active: true }
    case 'Tour Packages':
      return {
        title: '',
        slug: '',
        destination_id: destinations[0]?.id || '',
        category_id: categories[0]?.id || '',
        location: '',
        duration_days: 5,
        price: 19999,
        old_price: 24999,
        rating: 4.8,
        review_count: 100,
        badge: 'Popular',
        cover_image: '',
        highlights: 'Handpicked stays, Sightseeing, Private transfers',
        inclusions: 'Accommodation in verified stays\nDaily breakfast & dinner\nPrivate cab transfers & sightseeing',
        exclusions: 'Airfare or train tickets\nPersonal expenses & tips\nEntry fees not mentioned',
        stay_options: [],
        transfers_info: { ...emptyTransfersInfo },
        know_before_you_go: '',
        policies: Object.fromEntries(packagePolicyKeys.map(key => [key, ''])),
        tourism_info: '',
        overview: '',
        short_description: '',
        meta_title: '',
        meta_description: '',
        meta_keywords: '',
        canonical_url: '',
        og_image: '',
        is_indexable: true,
        sort_order: 0,
        is_featured: true,
        is_active: true,
      }
    case 'Activities':
      return { name: '', destination_id: destinations[0]?.id || '', category: '', price: 1999, image: '', description: '', highlights: '', meta_title: '', meta_description: '', meta_keywords: '', canonical_url: '', og_image: '', is_indexable: true, sort_order: 0, is_active: true }
    case 'Customers':
      return { name: '', email: '', phone: '', avatar: '' }
    case 'Blogs':
      return { title: '', slug: '', cover_image: '', excerpt: '', category: '', author: '', content: '', meta_title: '', meta_description: '', meta_keywords: '', canonical_url: '', og_image: '', is_indexable: true, status: 'published', region: 'India' }
    case 'FAQs':
      return { question: '', answer: '', section: 'general', sort_order: 1, is_active: true }
    case 'Coupons':
      return { code: '', discount_type: 'percentage', discount_value: 10, minimum_amount: 5000, usage_limit: 200, starts_at: '', expires_at: '', is_active: true, show_in_banner: false }
    case 'Banners':
      return { title: '', subtitle: '', image: '', mobile_image: '', link: '/deals', cta_text: 'Explore offer', cta_link: '/deals', sort_order: 1, is_active: true }
    case 'Testimonials':
      return { name: '', trip: '', text: '', rating: 5, image: '', is_featured: false, sort_order: 1, is_active: true }
    default:
      return {}
  }
}

const emptyDay = { day_number: 1, title: '', description: '', transfer_summary: '', stay_name: '', stay_rating: '4', is_leisure: false }
const emptyDeparture = { departure_date: '', total_seats: 20, available_seats: 20, is_active: true }

export default function AdminResourceModal({
  open,
  section,
  resource,
  record,
  destinations = [],
  categories = [],
  token,
  onClose,
  onSaved,
  onRecordUpdated,
}) {
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [markingContacted, setMarkingContacted] = useState(false)
  const [contactStatusError, setContactStatusError] = useState('')
  const [customerMessage, setCustomerMessage] = useState('')
  const [sendingCustomerMessage, setSendingCustomerMessage] = useState(false)
  const [customerMessageFeedback, setCustomerMessageFeedback] = useState(null)
  const [pkgTab, setPkgTab] = useState('details')

  const [itineraries, setItineraries] = useState([])
  const [dayForm, setDayForm] = useState(emptyDay)
  const [editingDayId, setEditingDayId] = useState(null)
  const [subSaving, setSubSaving] = useState(false)

  const [gallery, setGallery] = useState([])
  const [newImage, setNewImage] = useState({ image: '', caption: '', category: 'scenery' })
  const [departureDates, setDepartureDates] = useState([])
  const [departureForm, setDepartureForm] = useState(emptyDeparture)
  const [editingDepartureId, setEditingDepartureId] = useState(null)
  const [pendingDepartureDelete, setPendingDepartureDelete] = useState(null)
  const [customerBookingHistory, setCustomerBookingHistory] = useState({ customerId: null, bookings: [] })

  const isEdit = Boolean(record?.id)
  const isEditorScreen = isEdit || (open && section !== 'Bookings')
  const customerBookings = customerBookingHistory.customerId === record?.id
    ? customerBookingHistory.bookings
    : []
  const customerBookingsLoading = Boolean(open && section === 'Customers' && record?.id)
    && customerBookingHistory.customerId !== record.id

  useEffect(() => {
    if (open) {
      setForm(getInitialForm(section, record, destinations, categories))
      setError('')
      setContactStatusError('')
      setCustomerMessage('')
      setCustomerMessageFeedback(null)
      setPkgTab('details')
      const existingDays = Array.isArray(record?.itineraries) ? record.itineraries : []
      setItineraries(existingDays)
      setDayForm({ ...emptyDay, day_number: existingDays.length + 1 })
      setEditingDayId(null)
      setGallery(Array.isArray(record?.images) ? record.images : [])
      setNewImage({ image: '', caption: '', category: 'scenery' })
      setDepartureDates(Array.isArray(record?.departure_dates) ? record.departure_dates : [])
      setDepartureForm(emptyDeparture)
      setEditingDepartureId(null)
      setPendingDepartureDelete(null)
    }
  }, [open, section, record, destinations, categories])

  useEffect(() => {
    if (!open || !isEditorScreen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open, isEditorScreen])

  useEffect(() => {
    if (!open || section !== 'Customers' || !record?.id) return undefined

    let active = true
    apiFetch(`/api/admin/customers/${record.id}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
      .then(async response => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Unable to load customer bookings.')
        return data
      })
      .then(data => {
        if (active) setCustomerBookingHistory({ customerId: record.id, bookings: data.data?.bookings || [] })
      })
      .catch(err => {
        if (active) {
          setCustomerBookingHistory({ customerId: record.id, bookings: [] })
          setError(err.message)
        }
      })

    return () => { active = false }
  }, [open, section, record?.id, token])

  if (!open) return null

  const title = section === 'Bookings'
    ? `Booking ${record?.booking_reference}`
    : `${isEdit ? 'Edit' : 'Add'} ${section === 'Tour Packages' ? 'Package' : section.replace(/s$/, '')}`

  const refreshPackageSubItems = async packageId => {
    const [dayRes, imgRes, departureRes] = await Promise.all([
      apiFetch(`/api/admin/itineraries?package_id=${packageId}&per_page=50`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      }),
      apiFetch(`/api/admin/package_images?package_id=${packageId}&per_page=50`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      }),
      apiFetch(`/api/admin/departure_dates?package_id=${packageId}&per_page=50`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      }),
    ])
    if (dayRes.ok) {
      const d = await dayRes.json()
      const list = d.data || []
      setItineraries(list)
      setDayForm({ ...emptyDay, day_number: list.length + 1 })
    }
    if (imgRes.ok) {
      const imgData = await imgRes.json()
      setGallery(imgData.data || [])
    }
    if (departureRes.ok) {
      const departureData = await departureRes.json()
      setDepartureDates(departureData.data || [])
    }
  }

  const handleSaveDay = async () => {
    if (!record?.id || !dayForm.title.trim()) {
      setError('Please enter a day title before saving the itinerary day.')
      return
    }
    setSubSaving(true)
    setError('')
    try {
      const url = editingDayId ? `/api/admin/itineraries/${editingDayId}` : '/api/admin/itineraries'
      const method = editingDayId ? 'PUT' : 'POST'
      const response = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...dayForm, package_id: record.id }),
      })
      if (!response.ok) throw new Error('Unable to save itinerary day')
      setEditingDayId(null)
      await refreshPackageSubItems(record.id)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubSaving(false)
    }
  }

  const handleDeleteDay = async id => {
    setSubSaving(true)
    try {
      await apiFetch(`/api/admin/itineraries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      })
      await refreshPackageSubItems(record.id)
    } finally {
      setSubSaving(false)
    }
  }

  const handleAddGalleryImage = async () => {
    if (!record?.id || !newImage.image.trim()) {
      setError('Please select or paste an image URL first.')
      return
    }
    setSubSaving(true)
    setError('')
    try {
      const response = await apiFetch('/api/admin/package_images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...newImage, package_id: record.id, sort_order: gallery.length + 1 }),
      })
      if (!response.ok) throw new Error('Unable to add gallery image')
      setNewImage({ image: '', caption: '', category: 'scenery' })
      await refreshPackageSubItems(record.id)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubSaving(false)
    }
  }

  const handleDeleteGalleryImage = async id => {
    setSubSaving(true)
    try {
      await apiFetch(`/api/admin/package_images/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      })
      await refreshPackageSubItems(record.id)
    } finally {
      setSubSaving(false)
    }
  }

  const handleSaveDeparture = async () => {
    if (!record?.id || !departureForm.departure_date) {
      setError('Choose a departure date before saving.')
      return
    }

    setSubSaving(true)
    setError('')
    try {
      const payload = {
        ...departureForm,
        package_id: record.id,
        total_seats: Number(departureForm.total_seats),
        available_seats: Number(departureForm.available_seats),
      }
      const response = await apiFetch(
        editingDepartureId ? `/api/admin/departure_dates/${editingDepartureId}` : '/api/admin/departure_dates',
        {
          method: editingDepartureId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        }
      )
      const data = await response.json()
      if (!response.ok) {
        const firstErr = data.errors ? Object.values(data.errors)[0]?.[0] : null
        throw new Error(firstErr || data.message || 'Unable to save departure date.')
      }
      setDepartureForm(emptyDeparture)
      setEditingDepartureId(null)
      await refreshPackageSubItems(record.id)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubSaving(false)
    }
  }

  const handleDeleteDeparture = async () => {
    if (!pendingDepartureDelete) return
    setSubSaving(true)
    setError('')
    try {
      const response = await apiFetch(`/api/admin/departure_dates/${pendingDepartureDelete.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to delete departure date.')
      }
      setPendingDepartureDelete(null)
      await refreshPackageSubItems(record.id)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubSaving(false)
    }
  }

  const toggleDepartureSoldOut = async departure => {
    setSubSaving(true)
    setError('')
    try {
      const response = await apiFetch(`/api/admin/departure_dates/${departure.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          available_seats: departure.available_seats > 0 ? 0 : departure.total_seats,
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        const firstErr = data.errors ? Object.values(data.errors)[0]?.[0] : null
        throw new Error(firstErr || data.message || 'Unable to update departure availability.')
      }
      await refreshPackageSubItems(record.id)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubSaving(false)
    }
  }

  const handleSubmit = async event => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      let url = isEdit ? `/api/admin/${resource}/${record.id}` : `/api/admin/${resource}`
      let method = isEdit ? 'PUT' : 'POST'
      let payload = { ...form }

      if (section === 'Enquiries' && isEdit) {
        url = `/api/admin/enquiries/${record.id}`
      }
      if (section === 'Bookings' && isEdit) {
        payload = { status: form.status, payment_status: form.payment_status }
      }
      if (section === 'Customers' && isEdit) {
        payload = { name: form.name, email: form.email, phone: form.phone, avatar: form.avatar }
      }
      if (section === 'Reviews' && isEdit) {
        payload = { name: form.name, rating: form.rating, comment: form.comment, is_published: Boolean(form.is_published) }
      }
      if (section === 'Destinations') {
        payload.region = 'India'
      }
      if (section === 'Activities' && typeof payload.highlights === 'string') {
        payload.highlights = payload.highlights.split(',').map(item => item.trim()).filter(Boolean)
      }
      if (section === 'Tour Packages') {
        delete payload.images
        delete payload.itineraries
        delete payload.destination
        delete payload.category
        payload.highlights = String(payload.highlights || '').split(',').map(item => item.trim()).filter(Boolean)
        payload.inclusions = linesToList(payload.inclusions)
        payload.exclusions = linesToList(payload.exclusions)
        payload.know_before_you_go = linesToList(payload.know_before_you_go)
        payload.stay_options = (payload.stay_options || []).map(option => ({
          ...option,
          amenities: linesToList(option.amenities),
        }))
        payload.transfers_info = {
          ...payload.transfers_info,
          notes: linesToList(payload.transfers_info?.notes),
        }
        payload.policies = Object.fromEntries(
          packagePolicyKeys.map(key => [key, linesToList(payload.policies?.[key])])
        )
      }

      const response = await apiFetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })
      const data = await response.json()
      if (!response.ok) {
        const firstErr = data.errors ? Object.values(data.errors)[0]?.[0] : null
        throw new Error(firstErr || data.message || 'Save failed')
      }
      onSaved(isEdit ? `${section} record updated.` : `${section} record created.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const enquiryWhatsapp = record?.phone ? record.phone.replace(/\D/g, '') : ''

  const markEnquiryContacted = async () => {
    setMarkingContacted(true)
    setContactStatusError('')
    try {
      const response = await apiFetch(`/api/admin/enquiries/${record.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'contacted' }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to update enquiry status.')

      setForm(current => ({ ...current, status: 'contacted' }))
      onRecordUpdated?.()
    } catch (err) {
      setContactStatusError(err.message)
    } finally {
      setMarkingContacted(false)
    }
  }

  const sendCustomerMessage = async () => {
    const message = customerMessage.trim()
    if (!message) return

    setSendingCustomerMessage(true)
    setCustomerMessageFeedback(null)
    try {
      const response = await apiFetch(`/api/admin/enquiries/${record.id}/email`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      })
      const data = await response.json()
      if (!response.ok) {
        const firstError = data.errors ? Object.values(data.errors)[0]?.[0] : null
        throw new Error(firstError || data.message || 'Unable to send customer email.')
      }

      setCustomerMessage('')
      setCustomerMessageFeedback({ type: 'success', text: data.message || 'Customer email sent.' })
    } catch (err) {
      setCustomerMessageFeedback({ type: 'error', text: err.message })
    } finally {
      setSendingCustomerMessage(false)
    }
  }

  return (
    <div
      className={isEditorScreen ? 'admin-editor-screen' : 'modal-backdrop'}
      onMouseDown={event => !isEditorScreen && event.target === event.currentTarget && onClose()}
    >
      {isEditorScreen && (
        <header className="admin-editor-header">
          <button type="button" className="admin-editor-back" onClick={onClose}>
            <Icon name="chevronLeft" size={16} /> Back to list
          </button>
          <div>
            <p>ADMIN WORKSPACE / {section.toUpperCase()}</p>
            <h1>{title}</h1>
          </div>
          <div className="admin-editor-header-actions">
            <AdminButton onClick={onClose}>Cancel</AdminButton>
            <AdminButton variant="primary" onClick={() => document.getElementById('admin-resource-submit')?.click()} disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Record'}
            </AdminButton>
          </div>
        </header>
      )}
      <div
        className={isEditorScreen ? 'admin-editor-card' : 'enquiry-modal admin-modal'}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {!isEditorScreen && (
          <div className="admin-create-modal-head">
            <div>
              <p className="kicker">CREATE NEW</p>
              <h2>{title}</h2>
            </div>
            <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
          </div>
        )}
        {isEditorScreen && (
          <div className="admin-editor-form-intro">
            <div>
              <h2>{isEdit ? 'Record details' : 'New record details'}</h2>
              <p>{isEdit ? 'Manage and update every detail cleanly. Changes reflect live on the website.' : 'Enter the details below, then create this record.'}</p>
            </div>
            {section === 'Tour Packages' && (
              <div className="admin-editor-subtabs" role="tablist">
                {[
                  ['details', 'Details & Pricing'],
                  ['content', 'Media & Content'],
                  ['advanced', 'Stay & Travel Info'],
                  ['itinerary', `Itinerary (${itineraries.length})`],
                  ['departures', `Departures (${departureDates.length})`],
                  ['gallery', `Gallery (${gallery.length})`],
                  ['seo', 'SEO'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={pkgTab === key}
                    className={pkgTab === key ? 'active' : ''}
                    onClick={() => setPkgTab(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {error && <div className="admin-login-error">{error}</div>}

        <form onSubmit={handleSubmit} className={`admin-modal-form${isEditorScreen ? ' admin-editor-form' : ''}`}>
          {section === 'Bookings' && record && (
            <AdminFormSection
              title="Booking management"
              description="Review the reservation summary, traveller manifest, and update operational status."
              badge={record.booking_reference}
            >
              <AdminSummaryGrid
                items={[
                  { label: 'Trip / Activity', value: record.package?.title || record.activity?.name || 'India Trip', sub: record.variant || 'Standard' },
                  { label: 'Customer', value: record.customer_name, sub: `${record.customer_phone} • ${record.customer_email}` },
                  { label: 'Travel Date & Guests', value: String(record.travel_date).slice(0, 10), sub: `${record.adults} Adults, ${record.children} Children` },
                  { label: 'Total Amount', value: `₹${Number(record.total).toLocaleString('en-IN')}`, sub: `${String(record.payment_method || 'upi').toUpperCase()} • ${record.payment_status}` },
                ]}
              />
              {Array.isArray(record.travellers) && record.travellers.length > 0 && (
                <div className="admin-travellers-box full-span">
                  <strong>Saved Travellers ({record.travellers.length})</strong>
                  <div className="admin-travellers-chips">
                    {record.travellers.map(tr => (
                      <span key={tr.id} className="admin-traveller-chip">
                        <b>{tr.name}</b>
                        <small>{[tr.age ? `${tr.age} yrs` : '', tr.gender || ''].filter(Boolean).join(' • ') || 'Guest'}</small>
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <label>
                Booking Status
                <select value={form.status || 'confirmed'} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </label>
              <label>
                Payment Status
                <select value={form.payment_status || 'pending_collection'} onChange={e => setForm({ ...form, payment_status: e.target.value })}>
                  <option value="paid">paid</option>
                  <option value="pending_payment">pending_payment</option>
                  <option value="pending_collection">pending_collection</option>
                  <option value="refunded">refunded</option>
                </select>
              </label>
            </AdminFormSection>
          )}

          {section === 'Customers' && record && (
            <AdminFormSection
              title="Customer profile & booking history"
              description="Update contact details and review reservations linked to this account."
              badge={`${record.bookings_count ?? customerBookings.length} bookings`}
            >
              <label>Full name<input required value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
              <label>Email address<input required type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
              <label>Phone<input value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} /></label>
              <label>Avatar URL<input value={form.avatar || ''} onChange={e => setForm({ ...form, avatar: e.target.value })} /></label>
              <div className="admin-travellers-box full-span">
                <strong>Booking history</strong>
                {customerBookingsLoading ? (
                  <p>Loading booking history...</p>
                ) : customerBookings.length ? (
                  <div className="admin-customer-bookings">
                    {customerBookings.map(booking => (
                      <article key={booking.id}>
                        <div>
                          <strong>{booking.package?.title || booking.activity?.name || 'India Trip'}</strong>
                          <small>{booking.booking_reference} · {String(booking.travel_date).slice(0, 10)}</small>
                        </div>
                        <div>
                          <AdminStatusBadge tone={booking.status === 'cancelled' ? 'danger' : 'success'}>{booking.status}</AdminStatusBadge>
                          <small>₹{Number(booking.total).toLocaleString('en-IN')} · {booking.payment_status}</small>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p>No bookings are linked to this account yet.</p>
                )}
              </div>
            </AdminFormSection>
          )}

          {section === 'Enquiries' && record && (
            <AdminFormSection
              title="Lead CRM management"
              description="Follow up directly with the traveller, assign an agent, and log internal notes."
              badge={record.mode || 'enquiry'}
            >
              <AdminSummaryGrid
                items={[
                  { label: 'Traveller Name', value: record.name, sub: record.type || 'Website Lead' },
                  { label: 'Phone & Email', value: record.phone, sub: record.email || 'No email provided' },
                  { label: 'Destination & Group', value: record.destination || 'India', sub: record.travellers ? `${record.travellers} travellers` : 'Flexible group' },
                  { label: 'Preferred Date', value: record.travel_date ? String(record.travel_date).slice(0, 10) : 'Flexible', sub: `Created ${String(record.created_at || '').slice(0, 10)}` },
                ]}
              />
              {record.message && (
                <div className="admin-travellers-box full-span">
                  <strong>Traveller Message</strong>
                  <p style={{ margin: '6px 0 0', color: '#475467' }}>{record.message}</p>
                </div>
              )}
              <div className="admin-quick-contact-row full-span">
                {record.phone && <a className="admin-ui-button admin-ui-button-secondary" href={`tel:${record.phone.replace(/\s/g, '')}`}><Icon name="phone" size={14} /> Call Lead</a>}
                {enquiryWhatsapp && <a className="admin-ui-button admin-ui-button-secondary" href={`https://wa.me/${enquiryWhatsapp}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={14} /> WhatsApp</a>}
                {record.email && <a className="admin-ui-button admin-ui-button-secondary" href={`mailto:${record.email}`}><Icon name="mail" size={14} /> Send Email</a>}
                {form.status !== 'contacted' && (
                  <button type="button" className="admin-ui-button admin-ui-button-primary" onClick={markEnquiryContacted} disabled={markingContacted}>
                    {markingContacted ? 'Updating...' : 'Mark contacted'}
                  </button>
                )}
              </div>
              <p className="admin-enquiry-contact-note full-span">
                Mark as contacted after you have spoken with the traveller; opening a call link cannot confirm that they answered.
              </p>
              {contactStatusError && <p className="admin-enquiry-feedback admin-enquiry-feedback-error full-span" role="alert">{contactStatusError}</p>}
              <label>
                Lead Status
                <select value={form.status || 'new'} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="new">new</option>
                  <option value="contacted">contacted</option>
                  <option value="qualified">qualified</option>
                  <option value="closed">closed</option>
                </select>
              </label>
              <label>
                Assigned Agent
                <input value={form.assignment || ''} onChange={e => setForm({ ...form, assignment: e.target.value })} placeholder="e.g. Riya (India Desk)" />
              </label>
              <label>
                Follow-up Date &amp; Time
                <input type="datetime-local" value={form.follow_up_at || ''} onChange={e => setForm({ ...form, follow_up_at: e.target.value })} />
              </label>
              <label>
                Lead Source / Type
                <input value={form.type || ''} onChange={e => setForm({ ...form, type: e.target.value })} placeholder="Callback / Package Enquiry" />
              </label>
              <label className="full-span">
                Internal Notes (private; not emailed)
                <textarea rows={3} value={form.internal_notes || ''} onChange={e => setForm({ ...form, internal_notes: e.target.value })} placeholder="Call notes, quote shared, preferred hotels..." />
              </label>
              <div className="admin-enquiry-email-composer full-span">
                <h3>Email a message to the traveller</h3>
                <p>{record.email ? `This message will be sent to ${record.email}. It is separate from internal notes.` : 'This enquiry has no email address, so a message cannot be sent.'}</p>
                <label>
                  Customer message
                  <textarea
                    rows={4}
                    value={customerMessage}
                    onChange={event => {
                      setCustomerMessage(event.target.value)
                      setCustomerMessageFeedback(null)
                    }}
                    maxLength={5000}
                    placeholder="Write the message you want the traveller to receive..."
                    disabled={!record.email || sendingCustomerMessage}
                  />
                </label>
                <div className="admin-enquiry-email-actions">
                  {customerMessageFeedback && (
                    <p className={`admin-enquiry-feedback admin-enquiry-feedback-${customerMessageFeedback.type}`} role={customerMessageFeedback.type === 'error' ? 'alert' : 'status'}>
                      {customerMessageFeedback.text}
                    </p>
                  )}
                  <button
                    type="button"
                    className="admin-ui-button admin-ui-button-primary"
                    onClick={sendCustomerMessage}
                    disabled={!record.email || !customerMessage.trim() || sendingCustomerMessage}
                  >
                    {sendingCustomerMessage ? 'Sending...' : 'Send message by email'}
                  </button>
                </div>
              </div>
            </AdminFormSection>
          )}

          {section === 'Destinations' && (
            <>
              <AdminFormSection title="Destination details" description="Keep the destination listing and homepage information current.">
                <label>Destination Name (India)<input required value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Coorg" /></label>
                <label>Best Time to Visit<input value={form.best_time || ''} onChange={e => setForm({ ...form, best_time: e.target.value })} placeholder="October to March" /></label>
                <MediaUrlField className="full-span" label="Hero Image URL" value={form.hero_image} onChange={val => setForm({ ...form, hero_image: val })} token={token} />
                <label className="full-span">Overview<textarea rows={3} value={form.overview || ''} onChange={e => setForm({ ...form, overview: e.target.value })} /></label>
                <label className="full-span">Short Description<textarea rows={2} value={form.short_description || ''} onChange={e => setForm({ ...form, short_description: e.target.value })} /></label>
                <label>Display Order<input type="number" min="0" value={form.sort_order || 0} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
                <div className="admin-checks-row">
                  <label className="admin-check"><input type="checkbox" checked={Boolean(form.is_featured)} onChange={e => setForm({ ...form, is_featured: e.target.checked })} /> Featured on Home</label>
                  <label className="admin-check"><input type="checkbox" checked={Boolean(form.is_active)} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
                </div>
              </AdminFormSection>
              <AdminFormSection title="SEO & Search Indexing" description="Control how this destination appears on search engines.">
                <label>SEO Title<input value={form.meta_title || ''} onChange={e => setForm({ ...form, meta_title: e.target.value })} /></label>
                <label>SEO Description<input value={form.meta_description || ''} onChange={e => setForm({ ...form, meta_description: e.target.value })} /></label>
                <label>SEO Keywords<input value={form.meta_keywords || ''} onChange={e => setForm({ ...form, meta_keywords: e.target.value })} /></label>
                <label>Canonical URL<input value={form.canonical_url || ''} onChange={e => setForm({ ...form, canonical_url: e.target.value })} /></label>
                <MediaUrlField className="full-span" label="Open Graph Image" value={form.og_image} onChange={val => setForm({ ...form, og_image: val })} token={token} />
                <label className="admin-check"><input type="checkbox" checked={Boolean(form.is_indexable)} onChange={e => setForm({ ...form, is_indexable: e.target.checked })} /> Allow search indexing</label>
              </AdminFormSection>
            </>
          )}

          {section === 'Categories' && (
            <AdminFormSection title="Category details" description="Set the collection name, artwork, description, order and visibility.">
              <label>Category Name<input required value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
              <label>Icon / Symbol<input value={form.icon || ''} onChange={e => setForm({ ...form, icon: e.target.value })} /></label>
              <label>Display Order<input type="number" min="0" value={form.sort_order || 0} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
              <MediaUrlField className="full-span" label="Category image" value={form.image || ''} onChange={image => setForm({ ...form, image })} token={token} />
              <label className="full-span">Description<textarea rows={3} value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
              <label className="admin-check full-span"><input type="checkbox" checked={Boolean(form.is_active)} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Active on website</label>
            </AdminFormSection>
          )}

          {section === 'Tour Packages' && (
            <>
              {(!isEdit || pkgTab === 'details') && (
                <AdminFormSection title="Package details & pricing" description="Update the itinerary listing, pricing, badges and visibility.">
                  <label className="full-span">Package Title<input required value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Kashmir Tulip & Gulmarg Special" /></label>
                  <label>
                    Indian Destination
                    <select required value={form.destination_id || ''} onChange={e => setForm({ ...form, destination_id: Number(e.target.value) })}>
                      {destinations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </label>
                  <label>
                    Category
                    <select required value={form.category_id || ''} onChange={e => setForm({ ...form, category_id: Number(e.target.value) })}>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </label>
                  <label>Route / Location<input required value={form.location || ''} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Srinagar • Gulmarg • Pahalgam" /></label>
                  <label>Duration (Days)<input required type="number" min="1" value={form.duration_days || 5} onChange={e => setForm({ ...form, duration_days: Number(e.target.value) })} /></label>
                  <label>Offer Price (₹)<input required type="number" min="500" value={form.price || 0} onChange={e => setForm({ ...form, price: Number(e.target.value) })} /></label>
                  <label>Old Price (₹)<input type="number" min="500" value={form.old_price || 0} onChange={e => setForm({ ...form, old_price: Number(e.target.value) })} /></label>
                  <label>Badge<input value={form.badge || ''} onChange={e => setForm({ ...form, badge: e.target.value })} placeholder="Bestseller / Trending / Deal" /></label>
                  <label>Display Order<input type="number" min="0" value={form.sort_order || 0} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
                  <label className="admin-check"><input type="checkbox" checked={Boolean(form.is_featured)} onChange={e => setForm({ ...form, is_featured: e.target.checked })} /> Featured on Home</label>
                  <label className="admin-check"><input type="checkbox" checked={Boolean(form.is_active)} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
                </AdminFormSection>
              )}

              {(!isEdit || pkgTab === 'content') && (
                <AdminFormSection title="Media, overview & inclusions" description="Control cover artwork, highlights, inclusions and exclusions shown on the package page.">
                  <MediaUrlField className="full-span" label="Cover Image URL" value={form.cover_image} onChange={val => setForm({ ...form, cover_image: val })} token={token} />
                  <label className="full-span">Short Description<textarea rows={2} value={form.short_description || ''} onChange={e => setForm({ ...form, short_description: e.target.value })} placeholder="Concise summary for cards and previews..." /></label>
                  <label className="full-span">Full Overview<textarea rows={3} value={form.overview || ''} onChange={e => setForm({ ...form, overview: e.target.value })} /></label>
                  <label className="full-span">Highlights (comma-separated)<input value={form.highlights || ''} onChange={e => setForm({ ...form, highlights: e.target.value })} /></label>
                  <label>Inclusions (one per line)<textarea rows={4} value={form.inclusions || ''} onChange={e => setForm({ ...form, inclusions: e.target.value })} placeholder="Accommodation&#10;Daily breakfast&#10;Private cab transfers" /></label>
                  <label>Exclusions (one per line)<textarea rows={4} value={form.exclusions || ''} onChange={e => setForm({ ...form, exclusions: e.target.value })} placeholder="Airfare&#10;Personal expenses" /></label>
                </AdminFormSection>
              )}

              {(!isEdit || pkgTab === 'advanced') && (
                <>
                  <AdminFormSection title="Stay options" description="Define the stay tiers and the pricing multiplier used for each tier.">
                    {(form.stay_options || []).map((option, index) => (
                      <div className="admin-subform-box full-span" key={`${option.name || 'stay'}-${index}`}>
                        <div className="admin-editor-subtabs">
                          <strong>{option.name || `Stay option ${index + 1}`}</strong>
                          <AdminButton
                            variant="dangerGhost"
                            onClick={() => setForm({
                              ...form,
                              stay_options: form.stay_options.filter((_, optionIndex) => optionIndex !== index),
                            })}
                          >
                            Remove option
                          </AdminButton>
                        </div>
                        <div className="admin-form-section-grid">
                          <label>Category name<input value={option.name || ''} onChange={e => setForm({
                            ...form,
                            stay_options: form.stay_options.map((item, optionIndex) => optionIndex === index ? { ...item, name: e.target.value } : item),
                          })} placeholder="Standard, Deluxe, Premium" /></label>
                          <label>Badge<input value={option.badge || ''} onChange={e => setForm({
                            ...form,
                            stay_options: form.stay_options.map((item, optionIndex) => optionIndex === index ? { ...item, badge: e.target.value } : item),
                          })} placeholder="Most popular" /></label>
                          <label>Price multiplier<input type="number" min="0.01" max="10" step="0.01" value={option.multiplier ?? 1} onChange={e => setForm({
                            ...form,
                            stay_options: form.stay_options.map((item, optionIndex) => optionIndex === index ? { ...item, multiplier: Number(e.target.value) } : item),
                          })} /></label>
                          <label className="full-span">Stay description<textarea rows={2} value={option.description || ''} onChange={e => setForm({
                            ...form,
                            stay_options: form.stay_options.map((item, optionIndex) => optionIndex === index ? { ...item, description: e.target.value } : item),
                          })} /></label>
                          <label className="full-span">Amenities (one per line)<textarea rows={3} value={option.amenities || ''} onChange={e => setForm({
                            ...form,
                            stay_options: form.stay_options.map((item, optionIndex) => optionIndex === index ? { ...item, amenities: e.target.value } : item),
                          })} /></label>
                          <MediaUrlField className="full-span" label="Stay image" value={option.image || ''} onChange={image => setForm({
                            ...form,
                            stay_options: form.stay_options.map((item, optionIndex) => optionIndex === index ? { ...item, image } : item),
                          })} token={token} />
                        </div>
                      </div>
                    ))}
                    <div className="full-span">
                      <AdminButton
                        variant="secondary"
                        icon="plus"
                        onClick={() => setForm({
                          ...form,
                          stay_options: [...(form.stay_options || []), { name: '', badge: '', description: '', multiplier: 1, amenities: '', image: '' }],
                        })}
                      >
                        Add stay option
                      </AdminButton>
                    </div>
                  </AdminFormSection>

                  <AdminFormSection title="Transfers information" description="Manage airport, railway, local sightseeing and private/shared transfer details.">
                    <label className="full-span">Transfer summary<input value={form.transfers_info?.summary || ''} onChange={e => setForm({
                      ...form,
                      transfers_info: { ...form.transfers_info, summary: e.target.value },
                    })} /></label>
                    <label>Pickup details<input value={form.transfers_info?.pickup || ''} onChange={e => setForm({
                      ...form,
                      transfers_info: { ...form.transfers_info, pickup: e.target.value },
                    })} /></label>
                    <label>Drop details<input value={form.transfers_info?.drop || ''} onChange={e => setForm({
                      ...form,
                      transfers_info: { ...form.transfers_info, drop: e.target.value },
                    })} /></label>
                    <label>Vehicle type<input value={form.transfers_info?.vehicle || ''} onChange={e => setForm({
                      ...form,
                      transfers_info: { ...form.transfers_info, vehicle: e.target.value },
                    })} /></label>
                    <label>Airport transfers<input value={form.transfers_info?.airport_transfer || ''} onChange={e => setForm({
                      ...form,
                      transfers_info: { ...form.transfers_info, airport_transfer: e.target.value },
                    })} /></label>
                    <label>Railway transfers<input value={form.transfers_info?.railway_transfer || ''} onChange={e => setForm({
                      ...form,
                      transfers_info: { ...form.transfers_info, railway_transfer: e.target.value },
                    })} /></label>
                    <label>Local sightseeing transfers<input value={form.transfers_info?.local_sightseeing || ''} onChange={e => setForm({
                      ...form,
                      transfers_info: { ...form.transfers_info, local_sightseeing: e.target.value },
                    })} /></label>
                    <label>Private cab information<input value={form.transfers_info?.private_cab || ''} onChange={e => setForm({
                      ...form,
                      transfers_info: { ...form.transfers_info, private_cab: e.target.value },
                    })} /></label>
                    <label>Shared transfer information<input value={form.transfers_info?.shared_transfer || ''} onChange={e => setForm({
                      ...form,
                      transfers_info: { ...form.transfers_info, shared_transfer: e.target.value },
                    })} /></label>
                    <label className="full-span">Transfer notes (one per line)<textarea rows={3} value={form.transfers_info?.notes || ''} onChange={e => setForm({
                      ...form,
                      transfers_info: { ...form.transfers_info, notes: e.target.value },
                    })} /></label>
                  </AdminFormSection>

                  <AdminFormSection title="Know before you go" description="Add requirements, documents, recommended items, weather notes and travel guidelines.">
                    <label className="full-span">Travel information (one item per line)<textarea rows={6} value={form.know_before_you_go || ''} onChange={e => setForm({ ...form, know_before_you_go: e.target.value })} /></label>
                  </AdminFormSection>

                  <AdminFormSection title="Package policies" description="Package policies override the matching website defaults; empty policy fields keep their existing fallbacks.">
                    {[
                      ['cancellation', 'Cancellation policy'],
                      ['refund', 'Refund policy'],
                      ['payment', 'Payment policy'],
                      ['child', 'Child policy'],
                      ['modification', 'Modification policy'],
                      ['conditions', 'General booking conditions'],
                    ].map(([key, label]) => (
                      <label className="full-span" key={key}>{label} (one item per line)
                        <textarea rows={3} value={form.policies?.[key] || ''} onChange={e => setForm({
                          ...form,
                          policies: { ...form.policies, [key]: e.target.value },
                        })} />
                      </label>
                    ))}
                  </AdminFormSection>

                  <AdminFormSection title="Tourism information" description="Share seasonal guidance, attractions, weather and local tourism advice.">
                    <label className="full-span">Tourism information<textarea rows={5} value={form.tourism_info || ''} onChange={e => setForm({ ...form, tourism_info: e.target.value })} /></label>
                  </AdminFormSection>
                </>
              )}

              {isEdit && pkgTab === 'departures' && (
                <AdminFormSection title="Departure dates" description="Manage upcoming group dates, seat availability and booking status.">
                  <div className="admin-subitems-list full-span">
                    {departureDates.length === 0 ? (
                      <p className="admin-subitems-empty">No departure dates yet. Add the first date below.</p>
                    ) : departureDates.map(departure => {
                      const soldOut = Number(departure.available_seats) === 0
                      const status = !departure.is_active ? 'Booking closed' : soldOut ? 'Sold out' : `${departure.available_seats} seats available`
                      return (
                        <div className="admin-subitem-card" key={departure.id}>
                          <div>
                            <AdminStatusBadge tone={!departure.is_active || soldOut ? 'warning' : 'success'}>{status}</AdminStatusBadge>
                            <strong>{String(departure.departure_date).slice(0, 10)}</strong>
                            <small>{departure.available_seats} / {departure.total_seats} seats</small>
                          </div>
                          <div className="admin-subitem-actions">
                            <AdminButton variant="ghost" onClick={() => {
                              setEditingDepartureId(departure.id)
                              setDepartureForm({
                                departure_date: String(departure.departure_date).slice(0, 10),
                                total_seats: Number(departure.total_seats),
                                available_seats: Number(departure.available_seats),
                                is_active: Boolean(departure.is_active),
                              })
                            }}>Edit</AdminButton>
                            <AdminButton variant="ghost" onClick={() => toggleDepartureSoldOut(departure)} disabled={subSaving}>
                              {soldOut ? 'Reopen seats' : 'Mark sold out'}
                            </AdminButton>
                            <AdminButton variant="dangerGhost" onClick={() => setPendingDepartureDelete(departure)} disabled={subSaving}>Delete</AdminButton>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <div className="admin-subform-box full-span">
                    <h4>{editingDepartureId ? 'Edit departure date' : 'Add departure date'}</h4>
                    <div className="admin-form-section-grid">
                      <label>Departure date<input type="date" required value={departureForm.departure_date} onChange={e => setDepartureForm({ ...departureForm, departure_date: e.target.value })} /></label>
                      <label>Total seats<input type="number" min="1" required value={departureForm.total_seats} onChange={e => setDepartureForm({ ...departureForm, total_seats: Number(e.target.value) })} /></label>
                      <label>Available seats<input type="number" min="0" max={departureForm.total_seats} required value={departureForm.available_seats} onChange={e => setDepartureForm({ ...departureForm, available_seats: Number(e.target.value) })} /></label>
                      <label className="admin-check"><input type="checkbox" checked={Boolean(departureForm.is_active)} onChange={e => setDepartureForm({ ...departureForm, is_active: e.target.checked })} /> Booking available</label>
                      <div className="full-span" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                        {editingDepartureId && <AdminButton onClick={() => { setEditingDepartureId(null); setDepartureForm(emptyDeparture) }}>Cancel edit</AdminButton>}
                        <AdminButton variant="primary" onClick={handleSaveDeparture} disabled={subSaving}>
                          {subSaving ? 'Saving...' : editingDepartureId ? 'Update departure' : 'Add departure'}
                        </AdminButton>
                      </div>
                    </div>
                  </div>
                </AdminFormSection>
              )}

              {isEdit && pkgTab === 'itinerary' && (
                <AdminFormSection title="Day-by-day itinerary manager" description="Add, edit or remove daily schedule stops for this tour package.">
                  <div className="admin-subitems-list full-span">
                    {itineraries.length === 0 ? (
                      <p className="admin-subitems-empty">No itinerary days added yet. Use the form below to add Day 1.</p>
                    ) : (
                      itineraries.map(day => (
                        <div className="admin-subitem-card" key={day.id}>
                          <div>
                            <AdminStatusBadge tone={day.is_leisure ? 'warning' : 'success'}>Day {day.day_number}</AdminStatusBadge>
                            <strong>{day.title}</strong>
                            <small>{[day.stay_name, day.transfer_summary].filter(Boolean).join(' • ') || day.description?.slice(0, 90)}</small>
                          </div>
                          <div className="admin-subitem-actions">
                            <AdminButton variant="ghost" onClick={() => { setEditingDayId(day.id); setDayForm({ ...emptyDay, ...day }) }}>Edit</AdminButton>
                            <AdminButton variant="dangerGhost" onClick={() => handleDeleteDay(day.id)} disabled={subSaving}>Delete</AdminButton>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="admin-subform-box full-span">
                    <h4>{editingDayId ? `Edit Day ${dayForm.day_number}` : 'Add Itinerary Day'}</h4>
                    <div className="admin-form-section-grid">
                      <label>Day Number<input type="number" min="1" value={dayForm.day_number} onChange={e => setDayForm({ ...dayForm, day_number: Number(e.target.value) })} /></label>
                      <label>Day Title<input value={dayForm.title} onChange={e => setDayForm({ ...dayForm, title: e.target.value })} placeholder="Arrival in Srinagar & Shikara Ride" /></label>
                      <label>Stay Name<input value={dayForm.stay_name || ''} onChange={e => setDayForm({ ...dayForm, stay_name: e.target.value })} placeholder="4★ Deluxe Houseboat / Hotel" /></label>
                      <label>Transfer Summary<input value={dayForm.transfer_summary || ''} onChange={e => setDayForm({ ...dayForm, transfer_summary: e.target.value })} placeholder="Private Innova Airport Pickup" /></label>
                      <label className="full-span">Description<textarea rows={2} value={dayForm.description || ''} onChange={e => setDayForm({ ...dayForm, description: e.target.value })} /></label>
                      <label className="admin-check"><input type="checkbox" checked={Boolean(dayForm.is_leisure)} onChange={e => setDayForm({ ...dayForm, is_leisure: e.target.checked })} /> Leisure Day</label>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', alignItems: 'center' }}>
                        {editingDayId && <AdminButton onClick={() => { setEditingDayId(null); setDayForm({ ...emptyDay, day_number: itineraries.length + 1 }) }}>Cancel edit</AdminButton>}
                        <AdminButton variant="primary" onClick={handleSaveDay} disabled={subSaving}>{subSaving ? 'Saving...' : editingDayId ? 'Update Day' : '+ Add Day'}</AdminButton>
                      </div>
                    </div>
                  </div>
                </AdminFormSection>
              )}

              {isEdit && pkgTab === 'gallery' && (
                <AdminFormSection title="Package photo gallery" description="Upload or link additional destination, stay, and activity photos.">
                  <div className="admin-gallery-grid full-span">
                    {gallery.length === 0 ? (
                      <p className="admin-subitems-empty">No extra gallery images yet.</p>
                    ) : (
                      gallery.map(img => (
                        <div className="admin-gallery-card" key={img.id}>
                          <img src={img.image} alt={img.caption || 'Package photo'} />
                          <div>
                            <strong>{img.caption || 'Gallery photo'}</strong>
                            <small>{img.category || 'scenery'}</small>
                          </div>
                          <AdminButton variant="dangerGhost" onClick={() => handleDeleteGalleryImage(img.id)} disabled={subSaving}>Remove</AdminButton>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="admin-subform-box full-span">
                    <h4>Add Gallery Image</h4>
                    <div className="admin-form-section-grid">
                      <MediaUrlField className="full-span" label="Image URL" value={newImage.image} onChange={val => setNewImage({ ...newImage, image: val })} token={token} />
                      <label>Caption<input value={newImage.caption} onChange={e => setNewImage({ ...newImage, caption: e.target.value })} placeholder="Dal Lake sunset view" /></label>
                      <label>
                        Category
                        <select value={newImage.category} onChange={e => setNewImage({ ...newImage, category: e.target.value })}>
                          <option value="scenery">Scenery</option>
                          <option value="stay">Stay / Hotel</option>
                          <option value="activities">Activities</option>
                        </select>
                      </label>
                      <div className="full-span" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <AdminButton variant="primary" onClick={handleAddGalleryImage} disabled={subSaving}>{subSaving ? 'Adding...' : '+ Add Photo'}</AdminButton>
                      </div>
                    </div>
                  </div>
                </AdminFormSection>
              )}

              {(!isEdit || pkgTab === 'seo') && (
                <AdminFormSection title="SEO & Search Indexing" description="Optional metadata for search engines and social sharing.">
                  <label>Meta Title<input value={form.meta_title || ''} onChange={e => setForm({ ...form, meta_title: e.target.value })} /></label>
                  <label>Meta Keywords<input value={form.meta_keywords || ''} onChange={e => setForm({ ...form, meta_keywords: e.target.value })} /></label>
                  <label className="full-span">Meta Description<textarea rows={2} value={form.meta_description || ''} onChange={e => setForm({ ...form, meta_description: e.target.value })} /></label>
                  <label>Canonical URL<input value={form.canonical_url || ''} onChange={e => setForm({ ...form, canonical_url: e.target.value })} /></label>
                  <MediaUrlField label="Open Graph Image" value={form.og_image} onChange={val => setForm({ ...form, og_image: val })} token={token} />
                  <label className="admin-check full-span"><input type="checkbox" checked={Boolean(form.is_indexable)} onChange={e => setForm({ ...form, is_indexable: e.target.checked })} /> Allow search indexing</label>
                </AdminFormSection>
              )}
            </>
          )}

          {section === 'Activities' && (
            <>
              <AdminFormSection title="Activity details" description="Manage the activity listing, destination and price.">
                <label className="full-span">Activity Name<input required value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
                <label>
                  Indian Destination
                  <select required value={form.destination_id || ''} onChange={e => setForm({ ...form, destination_id: Number(e.target.value) })}>
                    {destinations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </label>
                <label>Price per Person (₹)<input required type="number" min="100" value={form.price || 0} onChange={e => setForm({ ...form, price: Number(e.target.value) })} /></label>
                <MediaUrlField className="full-span" label="Image URL" value={form.image} onChange={val => setForm({ ...form, image: val })} token={token} />
                <label className="full-span">Description<textarea rows={3} value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
                <label>Category<input value={form.category || ''} onChange={e => setForm({ ...form, category: e.target.value })} /></label>
                <label>Display Order<input type="number" min="0" value={form.sort_order || 0} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
                <label className="full-span">Highlights (comma-separated)<input value={form.highlights || ''} onChange={e => setForm({ ...form, highlights: e.target.value })} /></label>
                <label className="admin-check full-span"><input type="checkbox" checked={Boolean(form.is_active)} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
              </AdminFormSection>
              <AdminFormSection title="SEO & Search Indexing">
                <label>SEO Title<input value={form.meta_title || ''} onChange={e => setForm({ ...form, meta_title: e.target.value })} /></label>
                <label>SEO Description<input value={form.meta_description || ''} onChange={e => setForm({ ...form, meta_description: e.target.value })} /></label>
                <label>SEO Keywords<input value={form.meta_keywords || ''} onChange={e => setForm({ ...form, meta_keywords: e.target.value })} /></label>
                <label>Canonical URL<input value={form.canonical_url || ''} onChange={e => setForm({ ...form, canonical_url: e.target.value })} /></label>
                <label className="admin-check full-span"><input type="checkbox" checked={Boolean(form.is_indexable)} onChange={e => setForm({ ...form, is_indexable: e.target.checked })} /> Allow search indexing</label>
              </AdminFormSection>
            </>
          )}

          {section === 'Blogs' && (
            <>
              <AdminFormSection title="Guide content" description="Create a publication-ready travel guide.">
                <label className="full-span">Guide Title<input required value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
                <label>Status<select value={form.status || 'published'} onChange={e => setForm({ ...form, status: e.target.value })}><option value="published">published</option><option value="draft">draft</option></select></label>
                <label>Category<input value={form.category || ''} onChange={e => setForm({ ...form, category: e.target.value })} /></label>
                <MediaUrlField className="full-span" label="Cover Image URL" value={form.cover_image} onChange={val => setForm({ ...form, cover_image: val })} token={token} />
                <label className="full-span">Author<input value={form.author || ''} onChange={e => setForm({ ...form, author: e.target.value })} /></label>
                <label className="full-span">Excerpt<textarea rows={2} value={form.excerpt || ''} onChange={e => setForm({ ...form, excerpt: e.target.value })} /></label>
                <label className="full-span">Content<textarea rows={5} value={form.content || ''} onChange={e => setForm({ ...form, content: e.target.value })} /></label>
              </AdminFormSection>
              <AdminFormSection title="SEO & Social">
                <label>SEO Title<input value={form.meta_title || ''} onChange={e => setForm({ ...form, meta_title: e.target.value })} /></label>
                <label>SEO Description<input value={form.meta_description || ''} onChange={e => setForm({ ...form, meta_description: e.target.value })} /></label>
                <label>SEO Keywords<input value={form.meta_keywords || ''} onChange={e => setForm({ ...form, meta_keywords: e.target.value })} /></label>
                <label>Canonical URL<input value={form.canonical_url || ''} onChange={e => setForm({ ...form, canonical_url: e.target.value })} /></label>
                <MediaUrlField className="full-span" label="Open Graph Image" value={form.og_image} onChange={val => setForm({ ...form, og_image: val })} token={token} />
                <label className="admin-check full-span"><input type="checkbox" checked={Boolean(form.is_indexable)} onChange={e => setForm({ ...form, is_indexable: e.target.checked })} /> Allow search indexing</label>
              </AdminFormSection>
            </>
          )}

          {section === 'Reviews' && (
            <AdminFormSection title="Review details" description="Moderate traveller feedback before publishing.">
              <label>Reviewer Name<input required value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
              <label>Rating<input required type="number" step="0.1" min="1" max="5" value={form.rating || 5} onChange={e => setForm({ ...form, rating: e.target.value })} /></label>
              <label className="full-span">Comment<textarea rows={3} required value={form.comment || ''} onChange={e => setForm({ ...form, comment: e.target.value })} /></label>
              <label className="admin-check full-span"><input type="checkbox" checked={Boolean(form.is_published)} onChange={e => setForm({ ...form, is_published: e.target.checked })} /> Published</label>
            </AdminFormSection>
          )}

          {section === 'FAQs' && (
            <AdminFormSection title="FAQ details" description="Keep answers clear and in the correct display order.">
              <label className="full-span">Question<input required value={form.question || ''} onChange={e => setForm({ ...form, question: e.target.value })} /></label>
              <label className="full-span">Answer<textarea rows={3} required value={form.answer || ''} onChange={e => setForm({ ...form, answer: e.target.value })} /></label>
              <label>Sort Order<input type="number" value={form.sort_order || 1} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
              <label className="admin-check"><input type="checkbox" checked={Boolean(form.is_active)} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
            </AdminFormSection>
          )}

          {section === 'Coupons' && (
            <AdminFormSection title="Coupon rules" description="Set the coupon validity dates and choose one active coupon to show in the sale strip.">
              <label>Coupon Code<input required value={form.code || ''} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="INDIA20" /></label>
              <label>Type<select value={form.discount_type || 'percentage'} onChange={e => setForm({ ...form, discount_type: e.target.value })}><option value="percentage">Percentage (%)</option><option value="fixed">Fixed (₹)</option></select></label>
              <label>Discount Value<input required type="number" value={form.discount_value || 0} onChange={e => setForm({ ...form, discount_value: Number(e.target.value) })} /></label>
              <label>Minimum Order (₹)<input type="number" value={form.minimum_amount || 0} onChange={e => setForm({ ...form, minimum_amount: Number(e.target.value) })} /></label>
              <label>Usage Limit<input type="number" value={form.usage_limit || 100} onChange={e => setForm({ ...form, usage_limit: Number(e.target.value) })} /></label>
              <label>Sale Starts On<input type="date" value={form.starts_at || ''} onChange={e => setForm({ ...form, starts_at: e.target.value })} /></label>
              <label>Sale Ends On<input required={Boolean(form.show_in_banner)} type="date" value={form.expires_at || ''} onChange={e => setForm({ ...form, expires_at: e.target.value })} /></label>
              <label className="admin-check full-span"><input type="checkbox" checked={Boolean(form.show_in_banner)} onChange={e => setForm({ ...form, show_in_banner: e.target.checked })} /> Show this coupon in the top sale strip with a countdown</label>
              <label className="admin-check full-span"><input type="checkbox" checked={Boolean(form.is_active)} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
            </AdminFormSection>
          )}

          {section === 'Banners' && (
            <AdminFormSection title="Banner details" description="Manage the hero/promotional artwork, target link and display order.">
              <label className="full-span">Banner Title<input required value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
              <MediaUrlField className="full-span" label="Desktop Image URL" value={form.image} onChange={val => setForm({ ...form, image: val })} token={token} required />
              <MediaUrlField className="full-span" label="Mobile Image URL (optional)" value={form.mobile_image} onChange={val => setForm({ ...form, mobile_image: val })} token={token} />
              <label className="full-span">Subtitle<input value={form.subtitle || ''} onChange={e => setForm({ ...form, subtitle: e.target.value })} /></label>
              <label>Target Link<input value={form.link || ''} onChange={e => setForm({ ...form, link: e.target.value })} placeholder="/deals" /></label>
              <label>CTA Text<input value={form.cta_text || ''} onChange={e => setForm({ ...form, cta_text: e.target.value })} /></label>
              <label>CTA Link<input value={form.cta_link || ''} onChange={e => setForm({ ...form, cta_link: e.target.value })} /></label>
              <label>Sort Order<input type="number" value={form.sort_order || 1} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
              <label className="admin-check full-span"><input type="checkbox" checked={Boolean(form.is_active)} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
            </AdminFormSection>
          )}

          {section === 'Testimonials' && (
            <AdminFormSection title="Traveller story" description="Add a concise customer testimonial for the website.">
              <label>Traveller Name<input required value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
              <label>Trip / Destination<input required value={form.trip || ''} onChange={e => setForm({ ...form, trip: e.target.value })} /></label>
              <label className="full-span">Testimonial<textarea rows={4} required value={form.text || ''} onChange={e => setForm({ ...form, text: e.target.value })} /></label>
              <label>Rating<input type="number" min="1" max="5" step="0.1" value={form.rating || 5} onChange={e => setForm({ ...form, rating: Number(e.target.value) })} /></label>
              <label>Display Order<input type="number" min="0" value={form.sort_order || 0} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
              <MediaUrlField className="full-span" label="Customer Image" value={form.image} onChange={val => setForm({ ...form, image: val })} token={token} />
              <label className="admin-check"><input type="checkbox" checked={Boolean(form.is_featured)} onChange={e => setForm({ ...form, is_featured: e.target.checked })} /> Featured</label>
              <label className="admin-check"><input type="checkbox" checked={Boolean(form.is_active)} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Active on homepage</label>
            </AdminFormSection>
          )}

          <div className="admin-modal-actions full-span">
            <AdminButton onClick={onClose}>
              {isEdit ? 'Back to list' : 'Cancel'}
            </AdminButton>
            <AdminButton id="admin-resource-submit" variant="primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Record'}
            </AdminButton>
          </div>
        </form>
      </div>
      <AdminConfirmDialog
        open={Boolean(pendingDepartureDelete)}
        title="Delete departure date?"
        description={pendingDepartureDelete
          ? `This will permanently remove the ${String(pendingDepartureDelete.departure_date).slice(0, 10)} departure date.`
          : ''}
        confirmLabel={subSaving ? 'Deleting...' : 'Delete departure'}
        onConfirm={handleDeleteDeparture}
        onCancel={() => setPendingDepartureDelete(null)}
      />
    </div>
  )
}
