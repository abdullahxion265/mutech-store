import { createContext, useContext, useState, useCallback } from 'react'
import { api, setToken } from '../lib/api'

const AdminAuthContext = createContext(null)

function getCachedAdmin() {
  const token = localStorage.getItem('mutech_admin_token')
  if (!token) return null
  const cached = localStorage.getItem('mutech_admin_profile')
  return cached ? JSON.parse(cached) : null
}

export function AdminAuthProvider({ children }) {
  // We don't have a /admin/me endpoint, so we trust the profile login saved
  // alongside the token; an expired token just surfaces as a 401 on the
  // first real request and the app can send them back to the login screen.
  const [admin, setAdmin] = useState(getCachedAdmin)

  const login = useCallback(async (email, password) => {
    const { token, admin } = await api.post('/admin/login', { email, password }, { auth: false })
    setToken(token)
    localStorage.setItem('mutech_admin_profile', JSON.stringify(admin))
    setAdmin(admin)
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    localStorage.removeItem('mutech_admin_profile')
    setAdmin(null)
  }, [])

  return (
    <AdminAuthContext.Provider value={{ admin, login, logout, isAuthenticated: Boolean(admin) }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth must be used within an AdminAuthProvider')
  return ctx
}
