import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

export function useDevices({ category, search }) {
  const { isAuthenticated } = useAuth()
  const [devices, setDevices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    const params = new URLSearchParams()
    if (category && category !== 'all') params.set('category', category)
    if (search) params.set('search', search)

    // Re-runs when auth state flips too, so isBookmarked flags refresh
    // right after sign-in without a manual reload.
    api
      .get(`/devices?${params.toString()}`, { auth: isAuthenticated })
      .then(({ devices }) => {
        if (!cancelled) setDevices(devices)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [category, search, isAuthenticated])

  return { devices, loading, error }
}
