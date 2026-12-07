import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, setToken } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // Only start "loading" if there's actually a token to verify — otherwise
  // there's nothing to wait for and we're definitely logged out already.
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('mutech_token')))

  useEffect(() => {
    const token = localStorage.getItem('mutech_token')
    if (!token) return

    api
      .get('/auth/me', { auth: true })
      .then(({ user }) => setUser(user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false))
  }, [])

  const signup = useCallback(async (name, email, password) => {
    const { token, user } = await api.post('/auth/signup', { name, email, password })
    setToken(token)
    setUser(user)
  }, [])

  const login = useCallback(async (email, password) => {
    const { token, user } = await api.post('/auth/login', { email, password })
    setToken(token)
    setUser(user)
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout, isAuthenticated: Boolean(user) }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
