const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

export function apiFetch(path, options) {
  const apiPath = String(path).replace(/^\/api(?=\/|$)/, '')
  const normalizedPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`

  return fetch(`${API_BASE_URL}${normalizedPath}`, options)
}
