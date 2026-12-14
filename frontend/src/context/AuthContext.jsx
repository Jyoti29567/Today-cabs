import { useCallback, useEffect, useState } from 'react'
import { AuthContext } from './AuthContextStore'
import { apiFetch } from '../utils/api'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('todaycabs-token') || '')
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('todaycabs-user') || 'null')
    } catch {
      return null
    }
  })
  const [authReady, setAuthReady] = useState(false)

  const clearAuth = useCallback(() => {
    localStorage.removeItem('todaycabs-token')
    localStorage.removeItem('todaycabs-user')
    setToken('')
    setUser(null)
  }, [])

  const saveAuth = useCallback((nextToken, nextUser) => {
    localStorage.setItem('todaycabs-token', nextToken)
    localStorage.setItem('todaycabs-user', JSON.stringify(nextUser))
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem('todaycabs-token')
    if (!activeToken) {
      setAuthReady(true)
      return
    }
    try {
      const response = await apiFetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${activeToken}`, Accept: 'application/json' },
      })
      if (!response.ok) {
        clearAuth()
      } else {
        const data = await response.json()
        if (data.user) {
          saveAuth(activeToken, data.user)
        }
      }
    } catch {
      // Keep cached user if backend is temporarily unreachable
    } finally {
      setAuthReady(true)
    }
  }, [clearAuth, saveAuth])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const logout = useCallback(async () => {
    const activeToken = localStorage.getItem('todaycabs-token')
    if (activeToken) {
      try {
        await apiFetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${activeToken}`, Accept: 'application/json' },
        })
      } catch {
        // Ignore network errors on logout
      }
    }
    clearAuth()
  }, [clearAuth])

  return (
    <AuthContext.Provider value={{ user, token, authReady, saveAuth, clearAuth, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}
