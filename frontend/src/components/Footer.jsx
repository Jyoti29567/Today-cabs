import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useCms } from '../context/useCms'
import { apiFetch } from '../utils/api'

const defaultFooterGroups = {
  footer_company: [
    { id: 'fc-about', title: 'About Us', link: '/about-us' },
    { id: 'fc-contact', title: 'Contact Us', link: '/contact-us' },
    { id: 'fc-guides', title: 'Travel Guide', link: '/travel-guides' },
    { id: 'fc-blog', title: 'Blog', link: '/blog' },
  ],
  footer_experiences: [
    { id: 'fe-destinations', title: 'All India Destinations', link: '/destinations/india' },
    { id: 'fe-packages', title: 'India Tour Packages', link: '/india-tour-packages' },
    { id: 'fe-honeymoon', title: 'Honeymoon Packages', link: '/honeymoon-packages' },
    { id: 'fe-weekends', title: 'Weekend Getaways', link: '/weekend-getaways' },
    { id: 'fe-deals', title: 'Festive Deals', link: '/deals' },
  ],
  footer_services: [
    { id: 'fs-bookings', title: 'My Bookings', link: '/my-bookings' },
    { id: 'fs-faq', title: 'FAQ', link: '/#faqs' },
    { id: 'fs-terms', title: 'Terms & Conditions', link: '/terms-and-conditions' },
    { id: 'fs-cancel', title: 'Cancellation Policy', link: '/cancellation-policy' },
    { id: 'fs-privacy', title: 'Privacy Policy', link: '/privacy-policy' },
  ],
  footer_support: [],
}

export default function Footer() {
  const { settings, sections } = useCms()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')

  const getLinks = location => {
    const cmsLinks = sections.filter(section => section.location === location)
    return cmsLinks.length ? cmsLinks : (defaultFooterGroups[location] || [])
  }

  const companyLinks = getLinks('footer_company')
  const experienceLinks = getLinks('footer_experiences')
  const serviceLinks = getLinks('footer_services')
  const supportLinks = getLinks('footer_support')

  const subscribe = async event => {
    event.preventDefault()
    if (!email.trim()) return
    setStatus('sending')
    try {
      const response = await apiFetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (!response.ok) throw new Error('Unable to subscribe')
      setStatus('done')
      setEmail('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <section className="newsletter-bar">
        <div className="newsletter-inner">
          <div className="newsletter-copy">
            <p className="kicker">{settings.newsletter_description || 'INDIA TRAVEL UPDATES'}</p>
            <h3>{settings.newsletter_heading || 'Get exclusive India holiday deals & seasonal guides'}</h3>
            <p>{settings.newsletter_subtext || 'Travel inspiration, limited offers and planning tips—sent occasionally.'}</p>
          </div>
          <form className="newsletter-form" onSubmit={subscribe}>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Newsletter email"
            />
            <button type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Joining...' : settings.newsletter_button || 'Subscribe'}
            </button>
          </form>
          {status === 'done' && (
            <span className="newsletter-msg success">
              <Icon name="check" size={15} /> You're subscribed to {settings.site_name || 'TodayCabs'} updates.
            </span>
          )}
          {status === 'error' && <span className="newsletter-msg error">Please enter a valid email address.</span>}
        </div>
      </section>

      <footer className="footer">
        <div className="footer-main">
          <div className="footer-about">
            <img src={settings.logo || '/todaycabs-logo.png'} alt={settings.site_name || 'TodayCabs'} />
            <p>{settings.footer_description || ''}</p>
            {settings.footer_address && <p>{settings.footer_address}</p>}
            <div className="footer-trust">
              <span><Icon name="check" size={14} /> Verified trips</span>
              <span><Icon name="check" size={14} /> 24/7 support</span>
            </div>
            <div className="footer-socials" aria-label="Social media">
              {settings.social_facebook && <a href={settings.social_facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Icon name="facebook" size={17} /></a>}
              {settings.social_instagram && <a href={settings.social_instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Icon name="instagram" size={17} /></a>}
              {settings.social_youtube && <a href={settings.social_youtube} target="_blank" rel="noreferrer" aria-label="YouTube"><Icon name="youtube" size={18} /></a>}
              {settings.social_linkedin && <a href={settings.social_linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Icon name="linkedin" size={17} /></a>}
            </div>
          </div>
          <div className="footer-link-column">
            <h3>Company</h3>
            {companyLinks.map(section => (
              <Link key={section.id} to={section.link || '/'}>{section.title}</Link>
            ))}
          </div>
          <div className="footer-experiences-column">
            <h3>Experiences</h3>
            <div className="footer-experience-links">
              {experienceLinks.map(section => (
                <Link key={section.id} to={section.link || '/'}>{section.title}</Link>
              ))}
            </div>
          </div>
          <div className="footer-link-column">
            <h3>Services</h3>
            {serviceLinks.map(section => (
              <Link key={section.id} to={section.link || '/'}>{section.title}</Link>
            ))}
          </div>
          <div className="footer-support-column">
            <h3>Support</h3>
            <p className="footer-support-intro">Questions about your trip? Our India travel team is here to help.</p>
            {supportLinks.map(section => (
              <Link key={section.id} to={section.link || '/'}>{section.title}</Link>
            ))}
            {settings.footer_phone && (
              <a className="footer-contact-link" href={`tel:${settings.footer_phone.replace(/\s/g, '')}`}>
                <Icon name="phone" size={15} /> {settings.footer_phone}
              </a>
            )}
            {settings.footer_email && (
              <a className="footer-contact-link" href={`mailto:${settings.footer_email}`}>
                <Icon name="mail" size={15} /> {settings.footer_email}
              </a>
            )}
            {(settings.footer_hours ?? 'Daily, 9:00 AM–9:00 PM') !== '' && (
              <span className="footer-hours"><Icon name="clock" size={15} /> {settings.footer_hours ?? 'Daily, 9:00 AM–9:00 PM'}</span>
            )}
          </div>
        </div>
        <div className="footer-bottom">
          <span>{settings.footer_copyright || ''}</span>
        </div>
      </footer>
    </>
  )
}
