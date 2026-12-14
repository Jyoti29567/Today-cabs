import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Seo from '../components/Seo'
import Icon from '../components/Icon'
import { useCms } from '../context/useCms'
import { getPageTemplateCopy, parseMiceOffers } from '../data/pageTemplateCopy'
import { apiFetch } from '../utils/api'

const staticPages = {
  mice: {
    kicker: 'MEETINGS · INCENTIVES · CONFERENCES · EVENTS',
    title: 'We are your Team Outing Experts',
    description: 'Plan team outings, dealer incentives and corporate retreats across India, with stays, travel and experiences shaped around your group.',
    content: [
      'Company offsites & retreats|Bring teams together with thoughtfully planned stays, meeting spaces, local experiences and comfortable group transfers across India.',
      'Team outings & employee engagement|Balance work and downtime with team activities, destination experiences and itineraries shaped around your people.',
      'Dealer & partner incentive travel|Recognise partners with well-coordinated group journeys, cultural experiences and clear on-ground travel plans.',
      'Meetings, conferences & leadership retreats|Coordinate venue stays, meeting schedules, delegate transfers and team support with one joined-up plan.',
    ].join('\n'),
  },
  'about-us': {
    kicker: 'ABOUT TODAYCABS',
    title: 'Curated India Holidays & Local Experiences',
    body: 'TodayCabs is dedicated exclusively to domestic travel across India. From Himalayan road expeditions in Ladakh and Spiti to houseboat retreats in Kerala, beach escapes in Andaman and Goa, and heritage circuits in Rajasthan, every journey is crafted with verified stays, transparent INR pricing, and reliable private cabs.',
  },
  'cancellation-policy': {
    kicker: 'BOOKING POLICIES',
    title: 'Cancellation & Rescheduling Policy',
    body: 'Cancellations made 30+ days before departure receive up to 90% refund (excluding non-refundable permits or ferry tickets). Cancellations 15–29 days prior incur a 25% fee, and within 14 days follow supplier hotel/cab policies. Free date rescheduling is available up to 15 days prior subject to availability.',
  },
  'privacy-policy': {
    kicker: 'PRIVACY & DATA',
    title: 'Privacy Policy',
    body: 'We collect only the contact and traveller details needed to confirm your domestic India stays, permits, cab transfers and customer support. Your details are never sold to third parties.',
  },
  'terms-and-conditions': {
    kicker: 'TERMS OF SERVICE',
    title: 'Terms & Conditions',
    body: 'All packages listed on TodayCabs are domestic Indian itineraries priced in Indian Rupees (INR). Final hotel check-in follows standard 1:00 PM / 11:00 AM timings and mountain routes remain subject to weather and local administration advisories.',
  },
}

const cmsManagedPageSlugs = ['contact-us', 'about-us', 'cancellation-policy', 'privacy-policy', 'terms-and-conditions']

const defaultAboutSections = [
  {
    title: 'Journeys built around India',
    text: 'TodayCabs focuses on domestic travel across India. Explore mountain routes in Kashmir and Ladakh, quiet backwaters in Kerala, beaches in Goa and Andaman, or heritage stays in Rajasthan. Each destination offers a different way to spend your time, from slow scenic days to a packed itinerary.',
  },
  {
    title: 'The details, in one place',
    text: 'A good holiday takes more than choosing a destination. We bring together curated stays, local activities and cab transfers, with clear trip details to make planning easier. Review the options for your trip and get in touch if you need help deciding what fits.',
  },
  {
    title: 'Plans that fit your pace',
    text: 'Start with a ready-made package or talk to our team about your dates and interests. Find a relaxed break, an active escape or a route that lets you discover somewhere new. Shape the days around what matters most to you, whether that is nature, culture or time to unwind.',
  },
  {
    title: 'Experiences beyond the usual route',
    text: 'Add local activities and experiences to make a destination your own. Try something adventurous, explore regional food and culture, or leave room in the itinerary for an unhurried day.',
  },
]

const cancellationGuidance = [
  {
    title: 'Review your booking details',
    text: 'Start with the terms shown for your package. Hotel, cab and other supplier services may each have conditions that apply to your trip.',
  },
  {
    title: 'Tell us what needs to change',
    text: 'Contact the travel team with your booking details and explain whether you want to cancel or request different travel dates.',
  },
  {
    title: 'Confirm options before making new plans',
    text: 'Available options depend on the terms and availability for the services in your package. Ask our team to clarify what applies to your booking.',
  },
]

const defaultPrivacySections = [
  {
    title: 'Details you may share',
    text: 'When you contact us or enquire about a trip, you may provide your name, phone number, email address, destination, travel dates, traveller count, preferences and the message you send. If you proceed with a booking, additional traveller or trip details may be needed to arrange the services you choose. Please share only information relevant to your enquiry or travel plans.',
  },
  {
    title: 'How we use your information',
    text: 'We use the details you provide to answer questions, understand your travel requirements, discuss suitable trip options and help coordinate requested arrangements. Contact and booking information also helps our team respond to trip-related questions and support requests.',
  },
  {
    title: 'Sharing for travel arrangements',
    text: 'Some trips involve hotels, cab operators, activity providers or other travel suppliers. Where needed to coordinate a service you request, relevant trip or traveller details may be shared with that provider. TodayCabs does not sell your personal details.',
  },
  {
    title: 'Enquiries and trip-related messages',
    text: 'When you send an enquiry through the website, we use the contact details and message you provide to respond and discuss your travel plans. We may also use those details to communicate information related to an enquiry, booking or support request.',
  },
  {
    title: 'Travel updates and emails',
    text: 'If you choose to subscribe to TodayCabs travel updates, the email address you provide is used for those communications, such as travel inspiration and offers. For questions about an update or to ask us to stop sending these emails, contact our team.',
  },
  {
    title: 'Keeping your details accurate',
    text: 'Please check that the contact and traveller information you submit is correct, especially when it is used for a trip arrangement. If something changes or you notice an error, get in touch so our team can review the details connected to your enquiry or booking.',
  },
  {
    title: 'Questions or requests about your information',
    text: 'If you want to ask how information you shared is being used, or need help correcting details related to an enquiry or trip, contact us by phone or email using the details on this page. Include enough context for our team to identify the relevant request.',
  },
]

const defaultTermsSections = [
  {
    title: 'Using TodayCabs',
    text: 'TodayCabs helps travellers explore domestic trip packages, activities and travel services across India. Information on this website is provided to help you compare options; review the details for your selected trip before making a booking or sending a request.',
  },
  {
    title: 'Package details and inclusions',
    text: 'Itineraries, inclusions, exclusions, travel dates and service details can differ between packages. Check the relevant package information and any trip-specific notes so you understand what is included and what you may need to arrange separately.',
  },
  {
    title: 'Prices and booking details',
    text: 'Packages are priced in Indian Rupees (INR). The amount and availability may depend on the dates and options you select. Review the final trip details and price shared for your request before confirming your plans.',
  },
  {
    title: 'Travel suppliers and service conditions',
    text: 'A trip may include services provided by hotels, cab operators, activity providers or other local suppliers. Their operating conditions may apply to the service they provide; check the relevant booking or supplier details for requirements that apply to your trip.',
  },
  {
    title: 'Traveller information and local requirements',
    text: 'Please provide accurate traveller and contact details when you make a request or booking. Travellers are responsible for following applicable local instructions and carrying any identification or permits required for their route or activity.',
  },
  {
    title: 'Timings, weather and local advisories',
    text: 'Hotel check-in and check-out commonly follow the timings stated by the property; many stays use 1:00 PM check-in and 11:00 AM check-out. Mountain routes and some activities may be affected by weather or local administration advisories, which can change access or schedules.',
  },
  {
    title: 'Changes and cancellations',
    text: 'Change and cancellation options depend on the terms provided for your package and the relevant supplier conditions. Read the trip-specific details and our Cancellation & Rescheduling Policy, and contact the travel team if you need help before changing your plans.',
  },
]

const parseStructuredContent = content => {
  const sections = []
  let current = null

  String(content || '').split(/\r?\n/).forEach(line => {
    const separator = line.indexOf('|')
    if (separator > 0) {
      if (current?.title && current.text.trim()) sections.push(current)
      current = {
        title: line.slice(0, separator).trim(),
        text: line.slice(separator + 1).trim(),
      }
    } else if (current) {
      current.text += `\n${line.trim()}`
    }
  })

  if (current?.title && current.text.trim()) sections.push(current)
  return sections
}

export default function GenericPage({ openEnquiry }) {
  const location = useLocation()
  const { settings } = useCms()
  const slug = location.pathname.replace(/^\/+/, '').split('/')[0]
  const contactPhone = settings.footer_phone || '+91 9286615147'
  const contactEmail = settings.footer_email || 'info@todaycabs.com'
  const whatsappNumber = (settings.whatsapp_number || '919286615147').replace(/\D/g, '')
  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    email: '',
    destination: '',
    travellers: '2',
    message: '',
  })
  const [contactStatus, setContactStatus] = useState({ type: '', message: '' })
  const [contactSubmitting, setContactSubmitting] = useState(false)
  const [page, setPage] = useState(staticPages[slug] || null)
  const [pageLoadError, setPageLoadError] = useState('')
  const [pageLoading, setPageLoading] = useState(false)
  const pageCopy = getPageTemplateCopy(slug, page)

  useEffect(() => {
    let active = true
    setPage(staticPages[slug] || null)
    setPageLoadError('')
    setPageLoading(true)
    apiFetch(`/api/cms/pages/${slug}`)
      .then(response => {
        if (!response.ok) throw new Error(`CMS page request failed (${response.status}).`)
        return response.json()
      })
      .then(data => {
        if (!data.data) throw new Error('CMS page response did not contain page data.')
        if (active) setPage(data.data)
      })
      .catch(() => {
        if (active && cmsManagedPageSlugs.includes(slug)) {
          setPageLoadError('The latest Admin content could not be loaded. Showing available fallback content.')
        }
      })
      .finally(() => {
        if (active) setPageLoading(false)
      })
    return () => { active = false }
  }, [slug])

  const submitContact = async event => {
    event.preventDefault()
    setContactStatus({ type: '', message: '' })
    setContactSubmitting(true)
    try {
      const response = await apiFetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...contactForm, mode: 'enquiry', type: 'Contact Page' }),
      })
      let data
      try {
        data = await response.json()
      } catch {
        throw new Error('The server returned an invalid response. Please try again.')
      }
      if (!response.ok) {
        const validationError = data.errors ? Object.values(data.errors)[0]?.[0] : null
        throw new Error(validationError || data.message || 'Unable to send your message. Please try again.')
      }
      setContactStatus({ type: 'success', message: pageCopy.success_message })
      setContactForm(current => ({ ...current, message: '' }))
    } catch (error) {
      setContactStatus({ type: 'error', message: error.message || 'Unable to send your message. Please try again.' })
    } finally {
      setContactSubmitting(false)
    }
  }

  const updateContactField = (field, value) => {
    setContactForm(current => ({ ...current, [field]: value }))
    setContactStatus(current => current.type === 'error' ? { type: '', message: '' } : current)
  }

  const aboutContentLines = (page?.content || page?.body || page?.description || '').split(/\n+/).map(line => line.trim()).filter(Boolean)
  const aboutSections = parseStructuredContent(page?.content || page?.body || page?.description)
  const aboutIntroduction = aboutSections.length ? [aboutSections[0].text] : aboutContentLines
  const aboutBodySections = aboutSections.length ? aboutSections.slice(1) : defaultAboutSections
  const contactSections = parseStructuredContent(page?.content)
  const contactContent = Object.fromEntries(contactSections.map(section => [section.title, section.text]))
  const contactText = (key, fallback) => contactContent[key] || fallback
  const contactSupportHeading = contactContent.support_heading || (!contactSections.length && page?.content) || 'Talk to our India travel specialists'
  const policyContent = page?.content || page?.body || ''
  const policyContentLines = policyContent.split(/\n+/).map(line => line.trim()).filter(Boolean)
  const policySections = parseStructuredContent(policyContent).map(section => {
    const isGuidance = /^guidance:/i.test(section.title)
    return {
      ...section,
      group: isGuidance ? 'guidance' : 'policy',
      title: section.title.replace(/^guidance:\s*/i, '').trim(),
    }
  })
  const policyParagraphs = policySections.length ? [] : policyContentLines
  const cancellationPolicySections = policySections.filter(section => section.group === 'policy')
  const cancellationGuidanceSections = policySections.filter(section => section.group === 'guidance')
  const cancellationGuidanceContent = cancellationGuidanceSections.length
    ? cancellationGuidanceSections
    : policySections.length ? [] : cancellationGuidance
  const privacySections = policySections.length ? policySections : defaultPrivacySections
  const privacyIntroduction = policySections.length ? '' : page?.content || page?.body || ''
  const termsSections = policySections.length ? policySections : defaultTermsSections
  const termsIntroduction = policySections.length ? '' : page?.content || page?.body || ''
  const aboutStats = [
    { value: settings.trust_travellers, label: settings.trust_travellers_label || 'Travellers' },
    { value: settings.trust_states, label: settings.trust_states_label || 'States explored' },
    { value: settings.trust_rating, label: settings.trust_rating_label || 'Guest rating' },
  ].filter(stat => stat.value)
  const pageLoadNotice = pageLoadError && cmsManagedPageSlugs.includes(slug)
    ? <div className="page-cms-fallback" role="status">{pageLoadError}</div>
    : null

  if (slug === 'mice') {
    const miceOffers = parseMiceOffers(page?.content)
    const micePrograms = [1, 2, 3, 4].map(index => ({
      title: pageCopy[`program_${index}_title`],
      text: pageCopy[`program_${index}_text`],
    })).filter(program => program.title && program.text)
    const planningBenefits = [
      [pageCopy.india_point_1_title, pageCopy.india_point_1_text],
      [pageCopy.india_point_2_title, pageCopy.india_point_2_text],
      [pageCopy.india_point_3_title, pageCopy.india_point_3_text],
    ]
    const planningSteps = [
      [pageCopy.process_step_1_title, pageCopy.process_step_1_text],
      [pageCopy.process_step_2_title, pageCopy.process_step_2_text],
      [pageCopy.process_step_3_title, pageCopy.process_step_3_text],
    ]

    return (
      <main className="static-rich-page mice-page">
        <Seo title={page?.meta_title || page?.title} description={page?.meta_description || page?.description} image={page?.og_image || page?.image} canonical={page?.canonical_url} indexable={page?.is_indexable} />
        <section
          className="mice-hero"
          style={page?.image ? { backgroundImage: `linear-gradient(90deg, rgba(10, 28, 45, .92), rgba(10, 28, 45, .60)), url("${page.image}")` } : undefined}
        >
          <div className="mice-hero-inner">
            <p className="mice-kicker">{page?.kicker}</p>
            <h1>{page?.title}</h1>
            <p className="mice-hero-description">{page?.description}</p>
            <p className="mice-hero-services">{pageCopy.hero_trust_line}</p>
            <div className="mice-hero-actions">
              <button type="button" className="mice-primary-button" onClick={() => openEnquiry && openEnquiry(pageCopy.hero_enquiry_title)}>
                {pageCopy.hero_primary_label}
              </button>
              <a className="mice-secondary-button" href={pageCopy.hero_secondary_link}>
                {pageCopy.hero_secondary_label}
              </a>
            </div>
            <div className="mice-hero-note">
              <span>{pageCopy.hero_note_label}</span>
              <p>{pageCopy.hero_note_text}</p>
            </div>
          </div>
        </section>
        <nav className="mice-category-nav" aria-label="Explore MICE services">
          <a href="#mice-program-2">{pageCopy.nav_team_label}</a>
          <a href="#mice-program-3">{pageCopy.nav_incentive_label}</a>
          <a href="#mice-domestic-tours">{pageCopy.nav_domestic_label}</a>
        </nav>
        <section className="mice-services-section" id="mice-domestic-tours">
          <div className="mice-section-heading">
            <p className="mice-section-kicker">{pageCopy.services_kicker}</p>
            <h2>{pageCopy.services_heading}</h2>
            <p>{pageCopy.services_intro}</p>
          </div>
          <div className="mice-offer-grid">
            {miceOffers.map((offer, index) => (
              <article className="mice-offer-card" key={`${offer.destination || offer.title}-${index}`}>
                <div className="mice-offer-image">
                  <img src={offer.image || page?.image} alt={offer.destination || offer.title} loading="lazy" />
                  <span>{offer.badge || pageCopy.offer_badge_label}</span>
                </div>
                <div className="mice-offer-content">
                  <p className="mice-offer-destination">{offer.destination}</p>
                  <h3>{offer.title}</h3>
                  <p className="mice-offer-description">{offer.description}</p>
                  <div className="mice-offer-details">
                    <span>{offer.duration}</span>
                    <span>{pageCopy.offer_group_label}: {offer.group_size}</span>
                  </div>
                  <div className="mice-offer-footer">
                    <div>
                      <span>{pageCopy.offer_quote_label}</span>
                      <strong>{offer.price_label || 'Custom group quote'}</strong>
                    </div>
                    <button
                      type="button"
                      className="mice-offer-quote"
                      onClick={() => openEnquiry && openEnquiry(`${pageCopy.hero_enquiry_title} - ${offer.destination || offer.title}`)}
                    >
                      {pageCopy.offer_button_label}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="mice-programs-section" id="mice-programs">
          <div className="mice-section-heading">
            <p className="mice-section-kicker">{pageCopy.programs_kicker}</p>
            <h2>{pageCopy.programs_heading}</h2>
          </div>
          <div className="mice-program-grid">
            {micePrograms.map((program, index) => (
              <article className="mice-program-card" id={`mice-program-${index + 1}`} key={program.title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{program.title}</h3>
                <p>{program.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="mice-intro-section">
          <div className="mice-section-heading">
            <p className="mice-section-kicker">{pageCopy.india_kicker}</p>
            <h2>{pageCopy.india_heading}</h2>
            <p>{pageCopy.india_intro}</p>
          </div>
          <div className="mice-benefit-grid">
            {planningBenefits.map(([title, text], index) => (
              <article className="mice-benefit-card" key={title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="mice-process-section">
          <div className="mice-section-heading">
            <p className="mice-section-kicker">{pageCopy.process_kicker}</p>
            <h2>{pageCopy.process_heading}</h2>
          </div>
          <div className="mice-process-grid">
            {planningSteps.map(([title, text], index) => (
              <article className="mice-process-card" key={title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="mice-cta-section">
          <div className="mice-cta-content">
            <p className="mice-section-kicker">{pageCopy.cta_kicker}</p>
            <h2>{pageCopy.cta_heading}</h2>
            <p>{pageCopy.cta_text}</p>
          </div>
          <button type="button" className="mice-primary-button" onClick={() => openEnquiry && openEnquiry(pageCopy.hero_enquiry_title)}>
            {pageCopy.cta_button}
          </button>
        </section>
      </main>
    )
  }

  if (slug === 'cancellation-policy') {
    return (
      <main className="static-rich-page cancellation-page">
        <Seo title={page?.meta_title || page?.title} description={page?.meta_description || page?.description} image={page?.og_image || page?.image} canonical={page?.canonical_url} indexable={page?.is_indexable} />
        {pageLoadNotice}
        <section className="cancellation-hero">
          <div className="cancellation-hero-inner">
            <div className="cancellation-hero-copy">
              <p className="kicker">{page?.kicker || 'BOOKING POLICIES'}</p>
              <h1>{page?.title || 'Cancellation & Rescheduling Policy'}</h1>
              <p>{page?.description || 'Review the cancellation and rescheduling terms for your trip before requesting a change.'}</p>
            </div>
            <div className="cancellation-hero-note">
              <span><Icon name="help" size={20} /></span>
              <div>
                <strong>{pageCopy.hero_note_heading}</strong>
                <p>{pageCopy.hero_note_text}</p>
              </div>
            </div>
          </div>
        </section>
        <section className="cancellation-layout">
          <div className="cancellation-policy-content">
            <div className="cancellation-content-heading">
              <p className="cancellation-kicker">{pageCopy.policy_kicker}</p>
              <h2>{pageCopy.policy_heading}</h2>
            </div>
            {cancellationPolicySections.length > 0 ? (
              <div className="cancellation-policy-sections">
                {cancellationPolicySections.map((section, index) => (
                  <article key={`${section.title}-${index}`}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <div><h3>{section.title}</h3><p>{section.text}</p></div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="cancellation-policy-copy">
                {policyParagraphs.map((paragraph, index) => <p key={`${index}-${paragraph}`}>{paragraph}</p>)}
              </div>
            )}
          </div>
          <aside className="cancellation-help-card">
            <span className="cancellation-help-icon"><Icon name="message" size={20} /></span>
            <p className="cancellation-kicker">{pageCopy.support_kicker}</p>
            <h2>{pageCopy.support_heading}</h2>
            <p>{pageCopy.support_text}</p>
            <a href={`tel:${contactPhone.replace(/\s/g, '')}`}><Icon name="phone" size={16} />{contactPhone}</a>
            <a href={`mailto:${contactEmail}`}><Icon name="mail" size={16} />{contactEmail}</a>
            <Link to="/contact-us">{pageCopy.support_link} <Icon name="arrow" size={16} /></Link>
          </aside>
        </section>
        {cancellationGuidanceContent.length > 0 && (
          <section className="cancellation-guidance">
            <div className="cancellation-guidance-heading">
              <p className="cancellation-kicker">{pageCopy.guidance_kicker}</p>
              <h2>{pageCopy.guidance_heading}</h2>
            </div>
            <div className="cancellation-guidance-grid">
              {cancellationGuidanceContent.map((item, index) => (
                <article key={`${item.title}-${index}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    )
  }

  if (slug === 'privacy-policy') {
    return (
      <main className="static-rich-page legal-page">
        <Seo title={page?.meta_title || page?.title} description={page?.meta_description || page?.description} image={page?.og_image || page?.image} canonical={page?.canonical_url} indexable={page?.is_indexable} />
        {pageLoadNotice}
        <section className="legal-hero">
          <div className="legal-hero-inner">
            <div className="legal-hero-copy">
              <p className="kicker">{page?.kicker || 'PRIVACY & DATA'}</p>
              <h1>{page?.title || 'Privacy Policy'}</h1>
              <p>{page?.description || 'Learn how the details you share help us plan trips and respond to your enquiries.'}</p>
            </div>
            <div className="legal-hero-note">
              <span><Icon name="help" size={20} /></span>
              <div>
                <strong>{pageCopy.hero_note_heading}</strong>
                <p>{pageCopy.hero_note_text}</p>
              </div>
            </div>
          </div>
        </section>
        <section className="legal-layout">
          <article className="legal-policy-content">
            <div className="legal-content-heading">
              <p className="legal-kicker">{pageCopy.content_kicker}</p>
              <h2>{pageCopy.content_heading}</h2>
            </div>
            {privacyIntroduction && <p className="legal-introduction">{privacyIntroduction}</p>}
            <div className="legal-policy-sections">
              {privacySections.map((section, index) => (
                <article key={`${section.title}-${index}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div><h3>{section.title}</h3><p>{section.text}</p></div>
                </article>
              ))}
            </div>
          </article>
          <aside className="legal-contact-card">
            <span className="legal-contact-icon"><Icon name="message" size={20} /></span>
            <p className="legal-kicker">{pageCopy.support_kicker}</p>
            <h2>{pageCopy.support_heading}</h2>
            <p>{pageCopy.support_text}</p>
            <a href={`tel:${contactPhone.replace(/\s/g, '')}`}><Icon name="phone" size={16} />{contactPhone}</a>
            <a href={`mailto:${contactEmail}`}><Icon name="mail" size={16} />{contactEmail}</a>
            <Link to="/contact-us">{pageCopy.contact_link} <Icon name="arrow" size={16} /></Link>
          </aside>
        </section>
      </main>
    )
  }

  if (slug === 'terms-and-conditions') {
    return (
      <main className="static-rich-page legal-page">
        <Seo title={page?.meta_title || page?.title} description={page?.meta_description || page?.description} image={page?.og_image || page?.image} canonical={page?.canonical_url} indexable={page?.is_indexable} />
        {pageLoadNotice}
        <section className="legal-hero">
          <div className="legal-hero-inner">
            <div className="legal-hero-copy">
              <p className="kicker">{page?.kicker || 'TERMS OF SERVICE'}</p>
              <h1>{page?.title || 'Terms & Conditions'}</h1>
              <p>{page?.description || 'Review these general booking and travel terms alongside the details for your selected trip.'}</p>
            </div>
            <div className="legal-hero-note">
              <span><Icon name="article" size={20} /></span>
              <div>
                <strong>{pageCopy.hero_note_heading}</strong>
                <p>{pageCopy.hero_note_text}</p>
              </div>
            </div>
          </div>
        </section>
        <section className="legal-layout">
          <article className="legal-policy-content">
            <div className="legal-content-heading">
              <p className="legal-kicker">{pageCopy.content_kicker}</p>
              <h2>{pageCopy.content_heading}</h2>
            </div>
            {termsIntroduction && <p className="legal-introduction">{termsIntroduction}</p>}
            <div className="legal-policy-sections">
              {termsSections.map((section, index) => (
                <article key={`${section.title}-${index}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div><h3>{section.title}</h3><p>{section.text}</p></div>
                </article>
              ))}
            </div>
          </article>
          <aside className="legal-contact-card">
            <span className="legal-contact-icon"><Icon name="message" size={20} /></span>
            <p className="legal-kicker">{pageCopy.support_kicker}</p>
            <h2>{pageCopy.support_heading}</h2>
            <p>{pageCopy.support_text}</p>
            <a href={`tel:${contactPhone.replace(/\s/g, '')}`}><Icon name="phone" size={16} />{contactPhone}</a>
            <a href={`mailto:${contactEmail}`}><Icon name="mail" size={16} />{contactEmail}</a>
            <Link to="/cancellation-policy">{pageCopy.cancellation_link} <Icon name="arrow" size={16} /></Link>
            <Link to="/contact-us">{pageCopy.contact_link} <Icon name="arrow" size={16} /></Link>
          </aside>
        </section>
      </main>
    )
  }

  if (slug === 'about-us') {
    return (
      <main className="static-rich-page about-page">
        <Seo title={page?.meta_title || page?.title} description={page?.meta_description || page?.description} image={page?.og_image || page?.image} canonical={page?.canonical_url} indexable={page?.is_indexable} />
        {pageLoadNotice}
        <section className="about-hero">
          <div className="about-hero-inner">
            <div className="about-hero-copy">
              <p className="kicker">{page?.kicker || 'ABOUT TODAYCABS'}</p>
              <h1>{page?.title || 'Curated India Holidays & Local Experiences'}</h1>
              <p>{page?.description || 'Discover India with journeys thoughtfully planned around the places, people and experiences that make every trip memorable.'}</p>
              <div className="about-hero-actions">
                <Link className="about-primary-link" to="/india-tour-packages">{pageCopy.hero_primary_cta} <Icon name="arrow" size={17} /></Link>
                <Link className="about-secondary-link" to="/contact-us">{pageCopy.hero_secondary_cta}</Link>
              </div>
            </div>
            <div className={`about-hero-visual${page?.image ? ' has-image' : ''}`}>
              {page?.image ? (
                <img src={page.image} alt={page.title || pageCopy.image_alt} />
              ) : (
                <div className="about-hero-art">
                  <span className="about-art-orbit about-art-orbit-one" />
                  <span className="about-art-orbit about-art-orbit-two" />
                  <span className="about-art-map"><Icon name="map" size={62} /></span>
                  <strong>{pageCopy.fallback_art_title}</strong>
                  <small>{pageCopy.fallback_art_subtitle}</small>
                </div>
              )}
              <div className="about-visual-caption">
                <span><Icon name="mapPin" size={16} /></span>
                <div><strong>{pageCopy.image_caption_title}</strong><small>{pageCopy.image_caption_text}</small></div>
              </div>
            </div>
          </div>
        </section>

        <section className="about-story-section">
          <div className="about-story">
            <div className="about-section-heading">
              <p className="about-section-kicker">{pageCopy.story_kicker}</p>
              <h2>{pageCopy.story_heading}</h2>
            </div>
            <div className="about-story-copy">
              {aboutIntroduction.map((paragraph, index) => <p key={`${index}-${paragraph}`}>{paragraph}</p>)}
            </div>
          </div>
          {aboutBodySections.length > 0 && (
            <div className="about-content-sections">
              {aboutBodySections.map((section, index) => (
                <article key={`${section.title}-${index}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <h3>{section.title}</h3>
                  <p>{section.text}</p>
                </article>
              ))}
            </div>
          )}
          {aboutStats.length > 0 && (
            <div className="about-stats" aria-label={pageCopy.stats_label}>
              {aboutStats.map(stat => (
                <div className="about-stat" key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="about-journey">
          <div className="about-journey-card">
            <span className="about-journey-icon"><Icon name="spark" size={23} /></span>
            <div>
              <p className="about-section-kicker">{pageCopy.journey_kicker}</p>
              <h2>{settings.global_cta_title || 'Your India story starts here'}</h2>
              <p>{settings.global_cta_text || 'Browse thoughtfully curated trips and find the journey that feels right for you.'}</p>
            </div>
            <Link to={settings.global_cta_link || '/india-tour-packages'} aria-label={settings.global_cta_label || 'Explore India packages'}>
              {settings.global_cta_label || 'Explore packages'} <Icon name="arrow" size={17} />
            </Link>
          </div>
        </section>
      </main>
    )
  }

  if (slug === 'contact-us') {
    return (
      <main className="static-rich-page contact-page">
        <Seo title={page?.meta_title || page?.title} description={page?.meta_description || page?.description} image={page?.og_image || page?.image} canonical={page?.canonical_url} indexable={page?.is_indexable} />
        {pageLoadNotice}
        <section className="contact-hero">
          <div className="contact-hero-inner">
            <div>
              <p className="kicker">{page?.kicker || 'GET IN TOUCH'}</p>
              <h1>{page?.title || 'Contact TodayCabs India Desk'}</h1>
              <p className="contact-hero-copy">
                {page?.description || 'Tell us where you want to go. Our India travel specialists will help you plan the details.'}
              </p>
            </div>
            <div className="contact-hero-note">
              <span className="contact-hero-note-icon"><Icon name="mapPin" size={20} /></span>
              <div>
                <strong>{contactText('hero_note_title', 'Local help for your India trip')}</strong>
                <span>{contactText('hero_note_text', 'Packages, activities and travel planning—handled by our team.')}</span>
              </div>
            </div>
          </div>
        </section>
        <div className="contact-grid">
          <div className="contact-info-card">
            <p className="contact-card-kicker">{contactText('support_kicker', 'TRAVEL SUPPORT')}</p>
            <h2>{contactSupportHeading}</h2>
            <p className="contact-info-intro">
              {contactText('support_intro', 'Share your plans or questions and we’ll help you find the right next step.')}
            </p>
            <div className="contact-method-list">
              <a className="contact-method" href={`tel:${contactPhone.replace(/\s/g, '')}`}>
                <span className="contact-method-icon"><Icon name="phone" size={18} /></span>
                <span><small>{pageCopy.call_label}</small><strong>{contactPhone}</strong></span>
                <Icon name="chevronRight" size={16} />
              </a>
              <a className="contact-method" href={`mailto:${contactEmail}`}>
                <span className="contact-method-icon"><Icon name="mail" size={18} /></span>
                <span><small>{pageCopy.email_label}</small><strong>{contactEmail}</strong></span>
                <Icon name="chevronRight" size={16} />
              </a>
              <a className="contact-method" href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">
                <span className="contact-method-icon"><Icon name="whatsapp" size={18} /></span>
                <span><small>{pageCopy.whatsapp_label}</small><strong>{pageCopy.whatsapp_text}</strong></span>
                <Icon name="external" size={16} />
              </a>
            </div>
            {(settings.footer_address || settings.footer_hours) && (
              <div className="contact-office-details">
                {settings.footer_address && (
                  <p><Icon name="mapPin" size={16} /><span><strong>{pageCopy.office_label}</strong>{settings.footer_address}</span></p>
                )}
                {settings.footer_hours && (
                  <p><Icon name="clock" size={16} /><span><strong>{pageCopy.hours_label}</strong>{settings.footer_hours}</span></p>
                )}
              </div>
            )}
          </div>
          <form className="contact-form-card" onSubmit={submitContact}>
            <div className="contact-form-heading">
              <p className="contact-card-kicker">{contactText('form_kicker', 'PLAN WITH US')}</p>
              <h2>{contactText('form_heading', 'Tell us about your trip')}</h2>
              <p>{contactText('form_description', 'Leave your details and our team will get back to you.')}</p>
            </div>
            {contactStatus.type === 'success' ? (
              <div className="contact-form-success" role="status">
                <span><Icon name="check" size={22} /></span>
                <h3>{pageCopy.success_heading.replace('{name}', contactForm.name || pageCopy.success_default_name)}</h3>
                <p>{contactStatus.message}</p>
                <button type="button" onClick={() => setContactStatus({ type: '', message: '' })}>{pageCopy.send_another_label}</button>
              </div>
            ) : (
              <>
                {contactStatus.type === 'error' && <p className="contact-form-error" role="alert">{contactStatus.message}</p>}
                <div className="contact-form-grid">
                  <label>
                    {pageCopy.name_label}
                    <input autoComplete="name" required maxLength={100} value={contactForm.name} onChange={event => updateContactField('name', event.target.value)} />
                  </label>
                  <label>
                    {pageCopy.phone_label}
                    <input autoComplete="tel" required type="tel" maxLength={20} value={contactForm.phone} onChange={event => updateContactField('phone', event.target.value)} />
                  </label>
                  <label>
                    {pageCopy.email_label_field}
                    <input autoComplete="email" required type="email" maxLength={150} value={contactForm.email} onChange={event => updateContactField('email', event.target.value)} />
                  </label>
                  <label>
                    {pageCopy.destination_label}
                    <input maxLength={150} placeholder={pageCopy.destination_placeholder} value={contactForm.destination} onChange={event => updateContactField('destination', event.target.value)} />
                  </label>
                  <label>
                    {pageCopy.travellers_label}
                    <select value={contactForm.travellers} onChange={event => updateContactField('travellers', event.target.value)}>
                      {[
                        ['1', pageCopy.traveller_option_1],
                        ['2', pageCopy.traveller_option_2],
                        ['3', pageCopy.traveller_option_3],
                        ['4', pageCopy.traveller_option_4],
                        ['5', pageCopy.traveller_option_5],
                        ['6+', pageCopy.traveller_option_6plus],
                      ].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </label>
                  <label className="contact-message-field">
                    {pageCopy.message_label}
                    <textarea required maxLength={2000} rows={4} value={contactForm.message} onChange={event => updateContactField('message', event.target.value)} placeholder={pageCopy.message_placeholder} />
                  </label>
                </div>
                <button type="submit" className="contact-submit-button" disabled={contactSubmitting}>
                  {contactSubmitting ? pageCopy.submitting_label : pageCopy.submit_label}
                  {!contactSubmitting && <Icon name="arrow" size={17} />}
                </button>
                <p className="contact-form-privacy">{contactText('form_privacy', 'Your details are used only to respond to this enquiry.')}</p>
              </>
            )}
          </form>
        </div>
      </main>
    )
  }

  if (page) {
    return (
      <main className="generic-page">
        <Seo title={page.meta_title || page.title} description={page.meta_description || page.description} image={page.og_image || page.image} canonical={page.canonical_url} indexable={page.is_indexable} />
        <section>
          <p className="kicker">{page.kicker}</p>
          <h1>{page.title}</h1>
          <p>{page.description || page.body}</p>
          {page.content && <p>{page.content}</p>}
          <Link className="generic-action" to="/india-tour-packages">Explore India Packages</Link>
        </section>
      </main>
    )
  }

  if (pageLoading) return <main className="generic-page"><section><p>Loading page...</p></section></main>

  return (
    <main className="generic-page">
      <section>
        <p className="kicker">TODAYCABS INDIA</p>
        <h1>Page not found</h1>
        <p>The page you requested does not exist. Discover curated India tour packages, activities and destinations instead.</p>
        <div className="account-actions">
          <Link className="generic-action" to="/">Go Home</Link>
          <Link className="generic-action secondary-outline" to="/india-tour-packages">Browse India Packages</Link>
        </div>
      </section>
    </main>
  )
}
