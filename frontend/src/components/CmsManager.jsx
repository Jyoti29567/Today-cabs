import { useCallback, useEffect, useState } from 'react'
import { useCms } from '../context/useCms'
import { AdminButton, AdminConfirmDialog, AdminStatusBadge } from './AdminUI'
import { MediaUrlField } from './MediaPickerModal'
import { Skeleton } from './Skeleton'
import Icon from './Icon'
import {
  pageContentEditorConfigs,
  pageTemplateCopyFields,
  parseMiceOffers,
  parsePageContent,
  serializeMiceOffers,
  serializePageContent,
} from '../data/pageTemplateCopy'
import { apiFetch } from '../utils/api'

const emptyPage = {
  title: '', slug: '', kicker: '', description: '', content: '', image: '', template_data: {},
  meta_title: '', meta_description: '', meta_keywords: '', canonical_url: '', og_image: '',
  is_indexable: true, status: 'draft', sort_order: 0,
}

const emptySection = {
  location: 'homepage', key: '', type: 'cta', title: '', subtitle: '', content: '',
  image: '', link: '', link_label: '', sort_order: 0, is_active: true, data: {},
}

const settingGroups = [
  ['General & Branding', ['site_name', 'logo', 'favicon']],
  ['Header & Promo Strip', ['sale_strip_text', 'header_india_label', 'header_contact']],
  ['Footer & Support Desk', ['footer_description', 'footer_address', 'footer_phone', 'footer_email', 'footer_hours', 'footer_copyright']],
  ['Newsletter', ['newsletter_description', 'newsletter_heading', 'newsletter_subtext', 'newsletter_button']],
  ['Social & WhatsApp', ['social_facebook', 'social_instagram', 'social_youtube', 'social_linkedin', 'whatsapp_number']],
  ['Homepage Hero & CTA', ['hero_badge', 'hero_title', 'hero_subtitle', 'global_cta_title', 'global_cta_text', 'global_cta_label', 'global_cta_link']],
  ['Trust Stats & Homepage Copy', [
    'trust_travellers', 'trust_travellers_label',
    'trust_states', 'trust_states_label',
    'trust_rating', 'trust_rating_label',
    'trust_support', 'trust_support_label',
    'home_packages_kicker', 'home_packages_title',
    'home_collections_kicker', 'home_collections_title',
    'home_support_kicker', 'home_support_title', 'home_support_intro', 'home_support_cta',
    'home_support_phone', 'home_support_cta_link', 'home_support_note',
    'home_support_chat_heading', 'home_support_chat_subheading', 'home_support_compose',
    'home_himalayan_promo_enabled', 'home_himalayan_kicker', 'home_himalayan_brand', 'home_himalayan_cta',
    'home_faqs_kicker', 'home_faqs_title', 'home_faqs_subtitle',
  ]],
  ['Pricing & Tax', [
    'pricing_tax_percent', 'pricing_child_multiplier',
    'pricing_premium_multiplier', 'pricing_deluxe_multiplier', 'pricing_luxury_multiplier',
  ]],
  ['SEO & Indexing', ['seo_title', 'seo_description', 'seo_keywords', 'seo_og_image', 'seo_canonical_url', 'seo_indexable']],
]

const settingLabels = {
  site_name: 'Website name', logo: 'Logo URL', favicon: 'Favicon URL',
  sale_strip_text: 'Header promotion text',
  header_india_label: 'Main India dropdown label', header_contact: 'Header contact',
  footer_description: 'Footer description', footer_address: 'Address',
  footer_phone: 'Phone', footer_email: 'Email', footer_hours: 'Support hours', footer_copyright: 'Copyright',
  newsletter_description: 'Newsletter kicker', newsletter_heading: 'Newsletter heading',
  newsletter_subtext: 'Newsletter subtext', newsletter_button: 'Button label',
  social_facebook: 'Facebook URL', social_instagram: 'Instagram URL', social_youtube: 'YouTube URL',
  social_linkedin: 'LinkedIn URL', whatsapp_number: 'WhatsApp number (digits only)',
  hero_badge: 'Hero badge', hero_title: 'Hero title', hero_subtitle: 'Hero subtitle',
  trust_travellers: 'Trust stat: Travellers', trust_travellers_label: 'Travellers caption',
  trust_states: 'Trust stat: States', trust_states_label: 'States caption',
  trust_rating: 'Trust stat: Rating', trust_rating_label: 'Rating caption',
  trust_support: 'Trust stat: Support', trust_support_label: 'Support caption',
  home_packages_kicker: 'Packages section kicker', home_packages_title: 'Packages section title',
  home_collections_kicker: 'Collections kicker', home_collections_title: 'Collections title',
  home_support_kicker: 'Trip support kicker', home_support_title: 'Trip support title',
  home_support_intro: 'Trip support intro', home_support_cta: 'Trip support button',
  home_support_phone: 'Trip support phone', home_support_cta_link: 'Trip support button link',
  home_support_note: 'Trip support note', home_support_chat_heading: 'Support phone heading',
  home_support_chat_subheading: 'Support phone subheading', home_support_compose: 'Support message prompt',
  home_himalayan_promo_enabled: 'Show Himalayan promotion', home_himalayan_kicker: 'Himalayan promotion label',
  home_himalayan_brand: 'Himalayan promotion brand', home_himalayan_cta: 'Himalayan promotion button',
  pricing_tax_percent: 'GST / tax rate (%)', pricing_child_multiplier: 'Child price multiplier',
  pricing_premium_multiplier: 'Premium stay multiplier', pricing_deluxe_multiplier: 'Deluxe stay multiplier',
  pricing_luxury_multiplier: 'Luxury stay multiplier',
  home_faqs_kicker: 'FAQ kicker', home_faqs_title: 'FAQ title', home_faqs_subtitle: 'FAQ subtitle',
  global_cta_title: 'Global CTA title', global_cta_text: 'Global CTA text',
  global_cta_label: 'CTA button label', global_cta_link: 'CTA link',
  seo_title: 'Default SEO title', seo_description: 'Default meta description',
  seo_keywords: 'Meta keywords', seo_og_image: 'Open Graph image',
  seo_canonical_url: 'Canonical URL', seo_indexable: 'Allow search indexing',
}

const mediaSettingKeys = ['logo', 'favicon', 'seo_og_image']

const sectionLocationOptions = [
  ['homepage', 'Homepage'],
  ['header', 'Header menu'],
  ['header_dropdown', 'Header destinations dropdown'],
  ['header_themes', 'Header themes dropdown'],
  ['footer_company', 'Footer: Company'],
  ['footer_experiences', 'Footer: Experiences'],
  ['footer_services', 'Footer: Services'],
  ['footer_support', 'Footer: Support'],
]

const errorMessage = data => data.errors ? Object.values(data.errors)[0]?.[0] : data.message || 'Unable to save changes.'

function CmsWorkspaceSkeleton() {
  return (
    <div className="cms-manager cms-manager-skeleton" role="status" aria-label="Loading CMS workspace" aria-busy="true">
      <div className="cms-tabs cms-tabs-skeleton" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => <Skeleton variant="line" className="cms-skeleton-tab" key={index} />)}
      </div>
      <div className="cms-skeleton-content" aria-hidden="true">
        <div className="cms-skeleton-heading">
          <Skeleton variant="line" className="cms-skeleton-title" />
          <Skeleton variant="line" className="cms-skeleton-subtitle" />
        </div>
        <div className="cms-skeleton-groups">
          {[0, 1].map(group => (
            <section className="cms-skeleton-group" key={group}>
              <Skeleton variant="line" className="cms-skeleton-group-title" />
              {[0, 1, 2].map(field => (
                <div className="cms-skeleton-field" key={field}>
                  <Skeleton variant="line" className="cms-skeleton-label" />
                  <Skeleton variant="line" className="cms-skeleton-input" />
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function CmsManager({ token, onToast }) {
  const { refreshCms } = useCms()
  const [tab, setTab] = useState('settings')
  const [settings, setSettings] = useState({})
  const [pages, setPages] = useState([])
  const [sections, setSections] = useState([])
  const [sectionPackages, setSectionPackages] = useState([])
  const [sectionFilter, setSectionFilter] = useState('all')
  const [media, setMedia] = useState([])
  const [mediaLoading, setMediaLoading] = useState(false)
  const [mediaError, setMediaError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [pageForm, setPageForm] = useState(emptyPage)
  const [sectionForm, setSectionForm] = useState(emptySection)
  const [editingPage, setEditingPage] = useState(null)
  const [editingSection, setEditingSection] = useState(null)
  const [pageEditorOpen, setPageEditorOpen] = useState(false)
  const [sectionEditorOpen, setSectionEditorOpen] = useState(false)
  const [mediaQuery, setMediaQuery] = useState('')
  const [uploading, setUploading] = useState(false)
  const [pendingConfirm, setPendingConfirm] = useState(null)

  const headers = useCallback(() => ({ Authorization: `Bearer ${token}`, Accept: 'application/json' }), [token])
  const contentEditorConfig = pageContentEditorConfigs[pageForm.slug]
  const contentSections = contentEditorConfig
    ? pageForm.slug === 'mice'
      ? parseMiceOffers(pageForm.content)
      : parsePageContent(pageForm.slug, pageForm.content)
    : []

  const updateContentSection = (index, patch) => {
    const nextSections = contentSections.map((section, sectionIndex) => (
      sectionIndex === index ? { ...section, ...patch } : section
    ))
    setPageForm({
      ...pageForm,
      content: pageForm.slug === 'mice'
        ? serializeMiceOffers(nextSections)
        : serializePageContent(pageForm.slug, nextSections),
    })
  }

  const addContentSection = () => {
    const nextSections = [
      ...contentSections,
      pageForm.slug === 'mice'
        ? { ...contentEditorConfig.initialItem }
        : { heading: contentEditorConfig.initialHeading, content: '', guidance: false },
    ]
    setPageForm({
      ...pageForm,
      content: pageForm.slug === 'mice'
        ? serializeMiceOffers(nextSections)
        : serializePageContent(pageForm.slug, nextSections),
    })
  }

  const removeContentSection = index => {
    const nextSections = contentSections.filter((_, sectionIndex) => sectionIndex !== index)
    setPageForm({
      ...pageForm,
      content: pageForm.slug === 'mice'
        ? serializeMiceOffers(nextSections)
        : serializePageContent(pageForm.slug, nextSections),
    })
  }

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await apiFetch('/api/admin/cms', { headers: headers() })
      const data = await response.json()
      if (!response.ok) throw new Error(errorMessage(data))
      setSettings(data.settings || {})
      setPages(data.pages || [])
      setSections(data.sections || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [headers])

  const loadMedia = useCallback(async (query = mediaQuery, signal) => {
    const params = new URLSearchParams({ per_page: '32' })
    if (query.trim()) params.set('q', query.trim())
    setMediaLoading(true)
    setMediaError('')
    try {
      const response = await apiFetch(`/api/admin/media?${params}`, { headers: headers(), signal })
      const data = await response.json()
      if (!response.ok) throw new Error(errorMessage(data))
      setMedia(data.data || [])
    } catch (err) {
      if (err.name !== 'AbortError') {
        setMedia([])
        setMediaError(err.message || 'Unable to load media.')
      }
    } finally {
      if (!signal?.aborted) setMediaLoading(false)
    }
  }, [headers, mediaQuery])

  const loadSectionPackages = useCallback(async () => {
    try {
      const response = await apiFetch('/api/admin/packages?per_page=100', { headers: headers() })
      const data = await response.json()
      if (!response.ok) throw new Error(errorMessage(data))
      setSectionPackages(data.data || [])
    } catch (err) {
      setError(err.message)
    }
  }, [headers])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    if (tab !== 'media') return undefined

    const controller = new AbortController()
    const timer = setTimeout(() => loadMedia(mediaQuery, controller.signal), mediaQuery.trim() ? 250 : 0)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [tab, mediaQuery, loadMedia])
  useEffect(() => { if (tab === 'sections' && sectionForm.location === 'homepage') loadSectionPackages() }, [tab, sectionForm.location, loadSectionPackages])

  const saveSettings = async event => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const response = await apiFetch('/api/admin/cms/settings', {
        method: 'PUT',
        headers: { ...headers(), 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(errorMessage(data))
      setSettings(data.data || settings)
      refreshCms()
      onToast('Website settings saved.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const savePage = async event => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const response = await apiFetch(editingPage ? `/api/admin/cms/pages/${editingPage.id}` : '/api/admin/cms/pages', {
        method: editingPage ? 'PUT' : 'POST',
        headers: { ...headers(), 'Content-Type': 'application/json' },
        body: JSON.stringify(pageForm),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(errorMessage(data))
      await load()
      refreshCms()
      setEditingPage(null)
      setPageForm(emptyPage)
      setPageEditorOpen(false)
      onToast(editingPage ? 'Page updated.' : 'Page created.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const saveSection = async event => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const response = await apiFetch(editingSection ? `/api/admin/cms/sections/${editingSection.id}` : '/api/admin/cms/sections', {
        method: editingSection ? 'PUT' : 'POST',
        headers: { ...headers(), 'Content-Type': 'application/json' },
        body: JSON.stringify(sectionForm),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(errorMessage(data))
      await load()
      refreshCms()
      setEditingSection(null)
      setSectionForm(emptySection)
      setSectionEditorOpen(false)
      onToast(editingSection ? 'Section updated.' : 'Section created.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!pendingConfirm) return
    const { kind, item } = pendingConfirm
    setPendingConfirm(null)

    if (kind === 'media') {
      const response = await apiFetch(`/api/admin/media/${item.id}`, { method: 'DELETE', headers: headers() })
      if (response.ok) {
        await loadMedia()
        onToast('Media deleted.')
      } else {
        setError(errorMessage(await response.json()))
      }
      return
    }

    const response = await apiFetch(`/api/admin/cms/${kind}/${item.id}`, { method: 'DELETE', headers: headers() })
    if (response.ok) {
      await load()
      refreshCms()
      onToast('Record deleted.')
    } else {
      setError(errorMessage(await response.json()))
    }
  }

  const upload = async event => {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    const form = new FormData()
    form.append('file', file)
    form.append('alt_text', file.name.replace(/\.[^.]+$/, '').replaceAll('-', ' '))
    try {
      const response = await apiFetch('/api/admin/media', { method: 'POST', headers: headers(), body: form })
      const data = await response.json()
      if (!response.ok) throw new Error(errorMessage(data))
      await loadMedia()
      onToast('Image uploaded.')
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const moveSection = async (sectionId, direction) => {
    const filtered = visibleSections
    const indexInFiltered = filtered.findIndex(s => s.id === sectionId)
    const nextIndex = indexInFiltered + direction
    if (indexInFiltered < 0 || nextIndex < 0 || nextIndex >= filtered.length) return

    const reordered = [...filtered]
    const [selected] = reordered.splice(indexInFiltered, 1)
    reordered.splice(nextIndex, 0, selected)

    const items = reordered.map((section, sortOrder) => ({ id: section.id, sort_order: sortOrder + 1 }))
    const response = await apiFetch('/api/admin/cms/sections/reorder', {
      method: 'POST',
      headers: { ...headers(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    })
    if (response.ok) {
      await load()
      refreshCms()
      onToast('Order updated.')
    } else {
      setError(errorMessage(await response.json()))
      await load()
    }
  }

  const visibleSections = sectionFilter === 'all'
    ? sections
    : sections.filter(section => section.location === sectionFilter)

  const updateSectionData = patch => setSectionForm(current => ({
    ...current,
    data: { ...(current.data || {}), ...patch },
  }))

  if (loading) return <CmsWorkspaceSkeleton />

  return (
    <div className="cms-manager">
      <div className="cms-tabs" role="tablist">
        {[
          ['settings', 'Site Settings & Copy'],
          ['pages', `Pages (${pages.length})`],
          ['sections', `Menus & Sections (${sections.length})`],
          ['media', 'Media Library'],
        ].map(([value, label]) => (
          <button
            type="button"
            key={value}
            role="tab"
            aria-selected={tab === value}
            className={tab === value ? 'active' : ''}
            onClick={() => {
              setTab(value)
              if (value === 'media') {
                setMediaLoading(true)
                setMediaError('')
              }
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <div className="admin-login-error" style={{ margin: '14px 20px 0' }}>{error}</div>}

      {tab === 'settings' && (
        <form className="cms-settings" onSubmit={saveSettings}>
          {settingGroups.map(([group, keys]) => (
            <fieldset key={group}>
              <legend>{group}</legend>
              <div className="cms-grid">
                {keys.map(key => {
                  if (mediaSettingKeys.includes(key)) {
                    return (
                      <MediaUrlField
                        key={key}
                        className="full-span"
                        label={settingLabels[key]}
                        value={settings[key] || ''}
                        onChange={val => setSettings({ ...settings, [key]: val })}
                        token={token}
                      />
                    )
                  }
                  return (
                    <label key={key} className={key.includes('description') || key.includes('subtitle') || key.includes('intro') ? 'full-span' : ''}>
                      {settingLabels[key] || key}
                      {['seo_indexable', 'home_himalayan_promo_enabled'].includes(key) ? (
                        <select value={String(settings[key] ?? '1')} onChange={event => setSettings({ ...settings, [key]: event.target.value })}>
                          <option value="1">{key === 'seo_indexable' ? 'Yes - index website' : 'Visible'}</option>
                          <option value="0">{key === 'seo_indexable' ? 'No - do not index' : 'Hidden'}</option>
                        </select>
                      ) : key.startsWith('pricing_') ? (
                        <input
                          type="number"
                          step="0.01"
                          min={key === 'pricing_tax_percent' || key === 'pricing_child_multiplier' ? '0' : '0.01'}
                          max={key === 'pricing_tax_percent' ? '100' : '10'}
                          value={settings[key] ?? ''}
                          onChange={event => setSettings({ ...settings, [key]: event.target.value })}
                        />
                      ) : key.includes('description') || key.includes('intro') ? (
                        <textarea rows={2} value={settings[key] || ''} onChange={event => setSettings({ ...settings, [key]: event.target.value })} />
                      ) : (
                        <input value={settings[key] || ''} onChange={event => setSettings({ ...settings, [key]: event.target.value })} />
                      )}
                    </label>
                  )
                })}
              </div>
            </fieldset>
          ))}
          <div className="cms-actions">
            <AdminButton variant="primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save all website settings'}
            </AdminButton>
          </div>
        </form>
      )}

      {tab === 'pages' && (
        <div className={`cms-two-column ${pageEditorOpen ? 'cms-editor-mode' : 'cms-list-mode'}`}>
          <div className="cms-list">
            <div className="cms-list-head">
              <h2>Static Pages</h2>
              <AdminButton variant="secondary" icon="plus" onClick={() => { setEditingPage(null); setPageForm(emptyPage); setPageEditorOpen(true) }}>
                New page
              </AdminButton>
            </div>
            {pages.map(page => (
              <article key={page.id}>
                <div>
                  <strong>{page.title}</strong>
                  <small>/{page.slug} • <AdminStatusBadge tone={page.status === 'published' ? 'success' : 'warning'}>{page.status}</AdminStatusBadge></small>
                </div>
                <div className="cms-item-actions">
                  <button type="button" onClick={() => { setEditingPage(page); setPageForm({ ...emptyPage, ...page }); setPageEditorOpen(true) }}>Edit</button>
                  <button type="button" className="danger" onClick={() => setPendingConfirm({ kind: 'pages', item: page })}>Delete</button>
                </div>
              </article>
            ))}
          </div>
          <form className="cms-editor" onSubmit={savePage}>
            <div className="cms-editor-toolbar">
              <button type="button" onClick={() => setPageEditorOpen(false)}>← Back to pages</button>
              <span>{editingPage ? 'EDIT PAGE' : 'NEW PAGE'}</span>
            </div>
            <div className="cms-editor-head">
              <h2>{editingPage ? `Editing: ${editingPage.title}` : 'Create new page'}</h2>
            </div>
            <fieldset className="cms-form-section">
              <legend>Page details</legend>
              <div className="cms-grid">
                <label className="full-span">Page title<input required value={pageForm.title} onChange={event => setPageForm({ ...pageForm, title: event.target.value })} /></label>
                <label>Slug<input value={pageForm.slug} onChange={event => setPageForm({ ...pageForm, slug: event.target.value })} placeholder="auto-generated-from-title" /></label>
                <label>Status<select value={pageForm.status} onChange={event => setPageForm({ ...pageForm, status: event.target.value })}><option value="draft">Draft</option><option value="published">Published</option></select></label>
                <label>Kicker<input value={pageForm.kicker || ''} onChange={event => setPageForm({ ...pageForm, kicker: event.target.value })} /></label>
                <label>Sort order<input type="number" min="0" value={pageForm.sort_order || 0} onChange={event => setPageForm({ ...pageForm, sort_order: Number(event.target.value) })} /></label>
                <MediaUrlField className="full-span" label="Banner image" value={pageForm.image} onChange={val => setPageForm({ ...pageForm, image: val })} token={token} />
                <label className="full-span">Description<textarea rows={3} value={pageForm.description || ''} onChange={event => setPageForm({ ...pageForm, description: event.target.value })} /></label>
                {contentEditorConfig ? (
                  <div className="cms-content-editor full-span">
                    <div className="cms-content-editor-heading">
                      <div>
                        <strong>{contentEditorConfig.title}</strong>
                        <small>{contentEditorConfig.description}</small>
                      </div>
                      {!contentEditorConfig.contactFields && (
                        <AdminButton icon="plus" onClick={addContentSection}>
                          {contentEditorConfig.addLabel}
                        </AdminButton>
                      )}
                    </div>
                    <div className="cms-content-section-list">
                      {contentSections.map((section, index) => {
                        const contactField = contentEditorConfig.contactFields?.find(field => field.key === section.heading)
                        return (
                          <article className="cms-content-section" key={`${section.destination || section.heading}-${index}`}>
                            <div className="cms-content-section-heading">
                              <strong>{contactField ? contactField.label : `${contentEditorConfig.itemLabel} ${index + 1}`}</strong>
                              {!contactField && (
                              <button
                                type="button"
                                className="cms-content-remove"
                                onClick={() => removeContentSection(index)}
                                aria-label={`Remove ${contentEditorConfig.itemLabel.toLowerCase()} ${index + 1}`}
                              >
                                Remove
                              </button>
                              )}
                            </div>
                            {pageForm.slug === 'mice' ? (
                              <div className="cms-content-fields cms-content-fields-stack">
                                {contentEditorConfig.fields.map(field => (
                                  field.key === 'image' ? (
                                    <MediaUrlField
                                      key={field.key}
                                      className="full-span"
                                      label="Destination card image"
                                      value={section.image || ''}
                                      onChange={value => updateContentSection(index, { image: value })}
                                      token={token}
                                    />
                                  ) : (
                                    <label className={field.multiline ? 'full-span' : ''} key={field.key}>
                                      {field.label}
                                      {field.multiline ? (
                                        <textarea
                                          rows={3}
                                          value={section[field.key] || ''}
                                          onChange={event => updateContentSection(index, { [field.key]: event.target.value })}
                                        />
                                      ) : (
                                        <input
                                          value={section[field.key] || ''}
                                          onChange={event => updateContentSection(index, { [field.key]: event.target.value })}
                                        />
                                      )}
                                    </label>
                                  )
                                ))}
                              </div>
                            ) : !contactField && (
                              <div className="cms-content-fields">
                              {contentEditorConfig.hasGuidance && (
                                <label>
                                  Section type
                                  <select
                                    value={section.guidance ? 'guidance' : 'policy'}
                                    onChange={event => updateContentSection(index, { guidance: event.target.value === 'guidance' })}
                                  >
                                    <option value="policy">Policy details</option>
                                    <option value="guidance">Helpful guidance</option>
                                  </select>
                                </label>
                              )}
                              <label>
                                {contentEditorConfig.headingLabel}
                                <input
                                  required
                                  value={section.heading}
                                  onChange={event => updateContentSection(index, { heading: event.target.value })}
                                />
                              </label>
                              </div>
                            )}
                            {pageForm.slug !== 'mice' && (
                              <label className="cms-content-body">
                                {contactField?.label || contentEditorConfig.contentLabel}
                                <textarea
                                  rows={contactField?.multiline || !contactField ? 3 : 2}
                                  value={section.content}
                                  onChange={event => updateContentSection(index, { content: event.target.value })}
                                />
                              </label>
                            )}
                          </article>
                        )
                      })}
                      {!contentSections.length && (
                        <p className="cms-content-empty">No content sections yet. Add one to start writing this page.</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <label className="full-span">
                    Content
                    <textarea
                      rows={6}
                      value={pageForm.content || ''}
                      onChange={event => setPageForm({ ...pageForm, content: event.target.value })}
                    />
                  </label>
                )}
              </div>
            </fieldset>
            {pageTemplateCopyFields[pageForm.slug]?.map(group => (
              <fieldset className="cms-form-section" key={group.title}>
                <legend>{group.title}</legend>
                <div className="cms-grid">
                  {group.fields.map(field => (
                    <label className={field.multiline ? 'full-span' : ''} key={field.key}>
                      {field.label}
                      {field.multiline ? (
                        <textarea
                          rows={3}
                          value={pageForm.template_data?.[field.key] ?? field.value}
                          onChange={event => setPageForm({
                            ...pageForm,
                            template_data: { ...(pageForm.template_data || {}), [field.key]: event.target.value },
                          })}
                        />
                      ) : (
                        <input
                          value={pageForm.template_data?.[field.key] ?? field.value}
                          onChange={event => setPageForm({
                            ...pageForm,
                            template_data: { ...(pageForm.template_data || {}), [field.key]: event.target.value },
                          })}
                        />
                      )}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <fieldset className="cms-form-section">
              <legend>SEO settings</legend>
              <div className="cms-grid">
                <label>SEO title<input value={pageForm.meta_title || ''} onChange={event => setPageForm({ ...pageForm, meta_title: event.target.value })} /></label>
                <label>SEO description<input value={pageForm.meta_description || ''} onChange={event => setPageForm({ ...pageForm, meta_description: event.target.value })} /></label>
                <label>Keywords<input value={pageForm.meta_keywords || ''} onChange={event => setPageForm({ ...pageForm, meta_keywords: event.target.value })} /></label>
                <label>Canonical URL<input value={pageForm.canonical_url || ''} onChange={event => setPageForm({ ...pageForm, canonical_url: event.target.value })} /></label>
                <MediaUrlField className="full-span" label="Open Graph image" value={pageForm.og_image} onChange={val => setPageForm({ ...pageForm, og_image: val })} token={token} />
                <label className="admin-check full-span"><input type="checkbox" checked={Boolean(pageForm.is_indexable)} onChange={event => setPageForm({ ...pageForm, is_indexable: event.target.checked })} /> Allow indexing</label>
              </div>
            </fieldset>
            <div className="cms-actions">
              <AdminButton variant="primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save page'}</AdminButton>
            </div>
          </form>
        </div>
      )}

      {tab === 'sections' && (
        <div className={`cms-two-column ${sectionEditorOpen ? 'cms-editor-mode' : 'cms-list-mode'}`}>
          <div className="cms-list">
            <div className="cms-list-head">
              <h2>Nav &amp; Sections</h2>
              <AdminButton variant="secondary" icon="plus" onClick={() => { setEditingSection(null); setSectionForm({ ...emptySection, location: sectionFilter === 'all' ? 'homepage' : sectionFilter }); setSectionEditorOpen(true) }}>
                New item
              </AdminButton>
            </div>
            <div className="cms-location-filter">
              <select value={sectionFilter} onChange={e => setSectionFilter(e.target.value)} aria-label="Filter sections by location">
                <option value="all">All locations ({sections.length})</option>
                {sectionLocationOptions.map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>
            {visibleSections.map(section => (
              <article key={section.id}>
                <div>
                  <strong>{section.title || section.key}</strong>
                  <small>{section.location} • {section.is_active ? 'Active' : 'Hidden'}</small>
                </div>
                <div className="cms-item-actions">
                  <button type="button" onClick={() => moveSection(section.id, -1)} title="Move up">↑</button>
                  <button type="button" onClick={() => moveSection(section.id, 1)} title="Move down">↓</button>
                  <button type="button" onClick={() => { setEditingSection(section); setSectionForm({ ...emptySection, ...section }); setSectionEditorOpen(true) }}>Edit</button>
                  <button type="button" className="danger" onClick={() => setPendingConfirm({ kind: 'sections', item: section })}>Delete</button>
                </div>
              </article>
            ))}
          </div>
          <form className="cms-editor" onSubmit={saveSection}>
            <div className="cms-editor-toolbar">
              <button type="button" onClick={() => setSectionEditorOpen(false)}>← Back to sections</button>
              <span>{editingSection ? 'EDIT SECTION' : 'NEW SECTION'}</span>
            </div>
            <div className="cms-editor-head">
              <h2>{editingSection ? `Editing: ${editingSection.title || editingSection.key}` : 'Create menu / section item'}</h2>
            </div>
            <fieldset className="cms-form-section">
              <legend>Placement &amp; content</legend>
              <div className="cms-grid">
                <label>
                  Location
                  <select value={sectionForm.location} onChange={event => setSectionForm({ ...sectionForm, location: event.target.value })}>
                    {sectionLocationOptions.map(([val, label]) => (
                      <option key={val} value={val}>{label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Type
                  <select value={sectionForm.type} onChange={event => setSectionForm({ ...sectionForm, type: event.target.value })}>
                    <option value="cta">CTA</option>
                    <option value="destination_group">Homepage destination group</option>
                    <option value="promo_slide">Homepage promo slide</option>
                    <option value="support_bubble">Homepage support conversation</option>
                    <option value="support_benefit">Homepage support benefit</option>
                    <option value="nav_item">Navigation item</option>
                    <option value="dropdown_item">Dropdown item</option>
                    <option value="footer_link">Footer link</option>
                    <option value="content">Content</option>
                  </select>
                </label>
                <label className="full-span">Title<input required value={sectionForm.title || ''} onChange={event => setSectionForm({ ...sectionForm, title: event.target.value })} /></label>
                <label>Link<input value={sectionForm.link || ''} onChange={event => setSectionForm({ ...sectionForm, link: event.target.value })} placeholder="/india-tour-packages" /></label>
                <label>Button label<input value={sectionForm.link_label || ''} onChange={event => setSectionForm({ ...sectionForm, link_label: event.target.value })} /></label>
                <MediaUrlField className="full-span" label="Image URL" value={sectionForm.image} onChange={val => setSectionForm({ ...sectionForm, image: val })} token={token} />
                <label>Sort order<input type="number" min="0" value={sectionForm.sort_order} onChange={event => setSectionForm({ ...sectionForm, sort_order: Number(event.target.value) })} /></label>
                <label className="admin-check"><input type="checkbox" checked={Boolean(sectionForm.is_active)} onChange={event => setSectionForm({ ...sectionForm, is_active: event.target.checked })} /> Active on website</label>
                <label className="full-span">Subtitle<textarea rows={2} value={sectionForm.subtitle || ''} onChange={event => setSectionForm({ ...sectionForm, subtitle: event.target.value })} /></label>
                <label className="full-span">Body content (optional)<textarea rows={2} value={sectionForm.content || ''} onChange={event => setSectionForm({ ...sectionForm, content: event.target.value })} /></label>
                {sectionForm.type === 'destination_group' && (
                  <>
                    <label className="full-span">
                      Destination slugs (fallback)
                      <input
                        value={(sectionForm.data?.destination_slugs || []).join(', ')}
                        onChange={event => updateSectionData({ destination_slugs: event.target.value.split(',').map(slug => slug.trim()).filter(Boolean), package_ids: null })}
                        placeholder="kashmir, ladakh"
                      />
                    </label>
                    <label className="full-span">
                      Included packages (select one or more)
                      <select
                        multiple
                        size={Math.min(Math.max(sectionPackages.length, 4), 8)}
                        value={(sectionForm.data?.package_ids || []).map(String)}
                        onChange={event => updateSectionData({
                          package_ids: Array.from(event.target.selectedOptions).map(option => Number(option.value)),
                        })}
                      >
                        {sectionPackages.map(pkg => <option key={pkg.id} value={pkg.id}>{pkg.title}</option>)}
                      </select>
                    </label>
                  </>
                )}
                {sectionForm.type === 'support_bubble' && (
                  <label>
                    Conversation role
                    <select value={sectionForm.data?.role || 'team'} onChange={event => updateSectionData({ role: event.target.value })}>
                      <option value="user">Traveller</option>
                      <option value="team">TodayCabs team</option>
                    </select>
                  </label>
                )}
                {sectionForm.type === 'support_benefit' && (
                  <label>
                    Benefit icon
                    <select value={sectionForm.data?.icon || 'map'} onChange={event => updateSectionData({ icon: event.target.value })}>
                      <option value="map">Map</option>
                      <option value="mapPin">Map pin</option>
                      <option value="calendar">Calendar</option>
                      <option value="phone">Phone</option>
                      <option value="help">Help</option>
                    </select>
                  </label>
                )}
              </div>
            </fieldset>
            <div className="cms-actions">
              <AdminButton variant="primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save section'}</AdminButton>
            </div>
          </form>
        </div>
      )}

      {tab === 'media' && (
        <div className="cms-media">
          <div className="cms-media-toolbar">
            <input
              value={mediaQuery}
              onChange={event => {
                setMediaQuery(event.target.value)
                setMediaLoading(true)
                setMediaError('')
              }}
              placeholder="Search media by filename or alt text..."
            />
            <label className="admin-ui-button admin-ui-button-primary">
              <Icon name="upload" size={15} />
              <span>{uploading ? 'Uploading...' : 'Upload image'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={upload} disabled={uploading} hidden />
            </label>
          </div>
          {mediaError && <p className="admin-login-error">{mediaError}</p>}
          <div className="cms-media-grid" aria-busy={mediaLoading}>
            {mediaLoading ? Array.from({ length: 8 }, (_, index) => (
              <article className="cms-media-skeleton" key={index} aria-hidden="true">
                <Skeleton variant="image" />
                <Skeleton variant="line" className="cms-media-skeleton-name" />
                <Skeleton variant="line" className="cms-media-skeleton-meta" />
              </article>
            )) : media.map(item => (
              <article key={item.id}>
                <img src={item.url} alt={item.alt_text || item.name} loading="lazy" decoding="async" />
                <strong>{item.name}</strong>
                <small>{item.width} × {item.height} • {Math.round(item.size / 1024)} KB</small>
                <input
                  defaultValue={item.alt_text || ''}
                  aria-label={`Alt text for ${item.name}`}
                  placeholder="Alt text..."
                  onBlur={async event => {
                    await apiFetch(`/api/admin/media/${item.id}`, { method: 'PUT', headers: { ...headers(), 'Content-Type': 'application/json' }, body: JSON.stringify({ alt_text: event.target.value }) })
                    onToast('Alt text updated.')
                  }}
                />
                <div className="cms-media-card-actions">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(item.url)
                      onToast('Image URL copied to clipboard.')
                    }}
                  >
                    <Icon name="copy" size={13} /> Copy URL
                  </button>
                  <button type="button" className="danger" onClick={() => setPendingConfirm({ kind: 'media', item })}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
            {!mediaLoading && !mediaError && media.length === 0 && (
              <p className="cms-media-empty">No media files found.</p>
            )}
          </div>
        </div>
      )}

      <AdminConfirmDialog
        open={Boolean(pendingConfirm)}
        title="Delete item?"
        description={`This will permanently delete "${pendingConfirm?.item?.title || pendingConfirm?.item?.name || 'this item'}".`}
        confirmLabel="Delete permanently"
        onCancel={() => setPendingConfirm(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
