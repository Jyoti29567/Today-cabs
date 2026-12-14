import { useCallback, useEffect, useState } from 'react'
import { CmsContext } from './CmsContextStore'
import { apiFetch } from '../utils/api'

export function CmsProvider({ children }) {
  const [cms, setCms] = useState({ settings: {}, sections: [], saleCoupon: null, loading: true })

  const loadCms = useCallback(() => {
    apiFetch('/api/cms')
      .then(response => (response.ok ? response.json() : Promise.reject()))
      .then(data => {
        const nextSettings = data.settings || {}
        setCms({
          settings: nextSettings,
          sections: data.sections || [],
          saleCoupon: data.sale_coupon || null,
          loading: false,
        })
        if (nextSettings.favicon) {
          const icon = document.head.querySelector('link[rel="icon"]')
          if (icon) icon.setAttribute('href', nextSettings.favicon)
        }
      })
      .catch(() => {
        setCms(current => ({ ...current, loading: false }))
      })
  }, [])

  useEffect(() => {
    loadCms()
  }, [loadCms])

  return (
    <CmsContext.Provider value={{ ...cms, refreshCms: loadCms }}>
      {children}
    </CmsContext.Provider>
  )
}
