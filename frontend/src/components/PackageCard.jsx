import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'
import { packageGalleries } from '../data/travelData'

export default function PackageCard({ pkg, wishlist = [], toggleWishlist, variant = 'default', onRequestCallback }) {
  const [activeImage, setActiveImage] = useState(0)
  const providedImages = [
    ...(Array.isArray(pkg.gallery) ? pkg.gallery : []),
    ...(Array.isArray(pkg.images) ? pkg.images : []),
  ]
  const imageSources = [
    pkg.image,
    ...(providedImages.length ? providedImages : packageGalleries[pkg.slug] || []),
  ]
  const images = [...new Set(imageSources.map(image => {
    if (typeof image === 'string') return image
    return image?.url || image?.image_url || image?.image || image?.path
  }).filter(Boolean).slice(0, 4))]
  const discount = pkg.oldPrice > pkg.price ? Math.round((pkg.oldPrice - pkg.price) / pkg.oldPrice * 100) : 0
  const savings = Math.max(0, pkg.oldPrice - pkg.price)

  const handleCallback = () => {
    if (onRequestCallback) onRequestCallback(pkg.title)
  }

  if (variant === 'showcase') {
    return (
      <article className="package-card showcase-card">
        <div className="showcase-photo">
          <Link className="showcase-photo-link" to={`/packages/${pkg.slug}`}>
            <img src={images[activeImage] || pkg.image} alt={pkg.title}/>
          </Link>
          {savings > 0 && <span className="showcase-save-tag">◇ Save ₹{savings.toLocaleString('en-IN')}</span>}
          <button
            className={wishlist.includes(pkg.slug) ? 'heart saved' : 'heart'}
            onClick={() => toggleWishlist(pkg.slug)}
            aria-label="Save package"
            aria-pressed={wishlist.includes(pkg.slug)}
          >
            {wishlist.includes(pkg.slug) ? '♥' : '♡'}
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                className="showcase-arrow prev"
                onClick={() => setActiveImage(i => (i - 1 + images.length) % images.length)}
                aria-label="Previous photo"
              >
                ‹
              </button>
              <button
                type="button"
                className="showcase-arrow next"
                onClick={() => setActiveImage(i => (i + 1) % images.length)}
                aria-label="Next photo"
              >
                ›
              </button>
              <div className="showcase-dots" aria-label="Package photos">
                {images.slice(0, 4).map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    className={activeImage === index ? 'active' : ''}
                    onClick={() => setActiveImage(index)}
                    aria-label={`Show package photo ${index + 1}`}
                    aria-pressed={activeImage === index}
                  />
                ))}
              </div>
            </>
          )}
        </div>
        <div className="showcase-package-body">
          <div className="showcase-package-meta">
            <span>◷ {pkg.durationLabel}</span>
            <span className="showcase-rating">★ {pkg.rating} <small>({pkg.reviews})</small></span>
          </div>
          <p className="showcase-location">{pkg.location}</p>
          <h3><Link className="package-title-link" to={`/packages/${pkg.slug}`}>{pkg.title}</Link></h3>
          <div className="showcase-highlights">
            {(pkg.highlights || []).slice(0, 2).map(item => <span key={item}>{item}</span>)}
            {(pkg.highlights || []).length > 2 && <span>+{pkg.highlights.length - 2}</span>}
          </div>
          <div className="showcase-price">
            <div><small>Starting from</small><strong>₹{pkg.price.toLocaleString('en-IN')}<span> / adult</span></strong></div>
            <div className="showcase-price-save">{savings > 0 && <><del>₹{pkg.oldPrice.toLocaleString('en-IN')}</del><span>Save ₹{savings.toLocaleString('en-IN')}</span></>}</div>
          </div>
          <div className="showcase-actions">
            <button type="button" className="showcase-call" onClick={handleCallback} aria-label={`Request a callback about ${pkg.title}`}><Icon name="phone" size={17}/></button>
            <button type="button" className="showcase-callback" onClick={handleCallback}>Request Callback</button>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="package-card">
      <Link className="package-image-button" to={`/packages/${pkg.slug}`}><img src={pkg.image} alt={pkg.title}/></Link>
      {pkg.badge && <span className="badge">{pkg.badge}</span>}
      <button className={wishlist.includes(pkg.slug) ? 'heart saved' : 'heart'} onClick={() => toggleWishlist(pkg.slug)} aria-label="Save package">{wishlist.includes(pkg.slug) ? '♥' : '♡'}</button>
      <div className="package-body">
        <p className="location">{pkg.location}</p>
        <h3><Link className="package-title-link" to={`/packages/${pkg.slug}`}>{pkg.title}</Link></h3>
        <div className="package-meta"><span>◷ {pkg.durationLabel}</span><span className="rating">★ {pkg.rating} <small>({pkg.reviews})</small></span></div>
        <div className="package-highlights">{(pkg.highlights || []).slice(0, 2).map(item => <span key={item}>✓ {item}</span>)}</div>
        <div className="price-row">
          <div><small>Starting from</small><strong>₹{pkg.price.toLocaleString('en-IN')}</strong>{pkg.oldPrice > pkg.price && <del>₹{pkg.oldPrice.toLocaleString('en-IN')}</del>}</div>
          <Link to={`/packages/${pkg.slug}`} aria-label={`View ${pkg.title}`}><Icon name="arrow" size={18}/></Link>
        </div>
        {discount > 0 && <span className="discount">{discount}% off</span>}
      </div>
    </article>
  )
}
