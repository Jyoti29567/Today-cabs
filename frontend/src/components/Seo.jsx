import { useEffect } from 'react'
import { useCms } from '../context/useCms'

export default function Seo({ title, description, keywords, image, canonical, indexable = true }) {
  const { settings } = useCms()

  useEffect(() => {
    const resolvedTitle = title || settings.seo_title || 'TodayCabs'
    const resolvedDescription = description || settings.seo_description || ''
    const resolvedImage = image || settings.seo_og_image || ''
    const resolvedCanonical = canonical || settings.seo_canonical_url || window.location.href
    document.title = resolvedTitle

    const setMeta = (name, content, property = false) => {
      if (!content) return
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`
      let element = document.head.querySelector(selector)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(property ? 'property' : 'name', name)
        document.head.appendChild(element)
      }
      element.setAttribute('content', content)
    }

    setMeta('description', resolvedDescription)
    setMeta('keywords', keywords || settings.seo_keywords)
    setMeta('robots', indexable && settings.seo_indexable !== '0' ? 'index, follow' : 'noindex, nofollow')
    setMeta('og:title', resolvedTitle, true)
    setMeta('og:description', resolvedDescription, true)
    setMeta('og:image', resolvedImage, true)
    setMeta('og:url', resolvedCanonical, true)

    let link = document.head.querySelector('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.setAttribute('rel', 'canonical')
      document.head.appendChild(link)
    }
    link.setAttribute('href', resolvedCanonical)
  }, [canonical, description, image, indexable, keywords, settings, title])

  return null
}
