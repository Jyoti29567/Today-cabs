import { createContext } from 'react'

export const CmsContext = createContext({
  settings: {},
  sections: [],
  saleCoupon: null,
  loading: true,
  refreshCms: () => {},
})
