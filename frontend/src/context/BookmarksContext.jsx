import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from './AuthContext'

const BookmarksContext = createContext(null)

export function BookmarksProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set())
  const [authModalOpen, setAuthModalOpen] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      setBookmarkedIds(new Set())
      return
    }
    api
      .get('/bookmarks', { auth: true })
      .then(({ devices }) => setBookmarkedIds(new Set(devices.map((d) => d.id))))
      .catch(() => {})
  }, [isAuthenticated])

  const toggleBookmark = useCallback(
    async (device) => {
      if (!isAuthenticated) {
        setAuthModalOpen(true)
        return
      }

      const alreadyBookmarked = bookmarkedIds.has(device.id)

      // Optimistic update, rolled back below if the request fails.
      setBookmarkedIds((prev) => {
        const next = new Set(prev)
        if (alreadyBookmarked) next.delete(device.id)
        else next.add(device.id)
        return next
      })

      try {
        if (alreadyBookmarked) {
          await api.delete(`/bookmarks/${device.id}`, { auth: true })
        } else {
          await api.post(`/bookmarks/${device.id}`, undefined, { auth: true })
        }
      } catch {
        setBookmarkedIds((prev) => {
          const next = new Set(prev)
          if (alreadyBookmarked) next.add(device.id)
          else next.delete(device.id)
          return next
        })
      }
    },
    [isAuthenticated, bookmarkedIds]
  )

  const isBookmarked = useCallback((id) => bookmarkedIds.has(id), [bookmarkedIds])
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), [])

  return (
    <BookmarksContext.Provider value={{ isBookmarked, toggleBookmark, authModalOpen, closeAuthModal }}>
      {children}
    </BookmarksContext.Provider>
  )
}

export function useBookmarks() {
  const ctx = useContext(BookmarksContext)
  if (!ctx) throw new Error('useBookmarks must be used within a BookmarksProvider')
  return ctx
}
