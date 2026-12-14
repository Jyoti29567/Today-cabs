import { useContext } from 'react'
import { CmsContext } from './CmsContextStore'

export function useCms() {
  return useContext(CmsContext)
}
