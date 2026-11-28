'use client'

import { getLibraryRatingsAction } from '@/app/actions/reviewActions'
import { useUser } from '@/contexts/UserContext'
import type { LibraryRating } from '@/types/reviews'
import { useParams } from 'next/navigation'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/** Where the other display settings of the library are kept in this browser */
const SETTINGS_STORAGE_KEY = 'userSettings'

interface LibraryRatingsContextType {
  /** Whether the user wants ratings shown in lists. Kept in this browser, like the other display settings. */
  showRatings: boolean
  setShowRatings: (showRatings: boolean) => void
  /** Ratings of the current library's books or podcasts, by book or podcast id */
  itemRatings: Map<string, LibraryRating>
  /** Ratings of the current library's authors, by author name */
  authorRatings: Map<string, LibraryRating>
  /** Call after a review changes */
  reload: () => void
}

const NO_RATINGS = new Map<string, LibraryRating>()

const LibraryRatingsContext = createContext<LibraryRatingsContextType>({
  showRatings: false,
  setShowRatings: () => {},
  itemRatings: NO_RATINGS,
  authorRatings: NO_RATINGS,
  reload: () => {}
})

/**
 * Loads the ratings of the library being viewed in one request, so lists can show them without each list request carrying them.
 * Nothing is loaded when reviews are disabled or the user turned ratings off.
 */
export function LibraryRatingsProvider({ children }: { children: React.ReactNode }) {
  const { serverSettings } = useUser()
  const { library: libraryId } = useParams<{ library?: string }>()
  const [showRatings, setShowRatingsState] = useState(true)
  const [ratings, setRatings] = useState({ itemRatings: NO_RATINGS, authorRatings: NO_RATINGS })
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || '{}')
      if (stored.showRatings === false) setShowRatingsState(false)
    } catch (error) {
      console.error('Failed to load user settings', error)
    }
  }, [])

  const setShowRatings = useCallback((show: boolean) => {
    setShowRatingsState(show)
    try {
      const stored = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || '{}')
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({ ...stored, showRatings: show }))
    } catch (error) {
      console.error('Failed to save user settings', error)
    }
  }, [])

  const enabled = serverSettings.reviewsEnabled && showRatings && !!libraryId

  useEffect(() => {
    if (!enabled || !libraryId) return
    let isCurrent = true
    const load = async () => {
      try {
        const response = await getLibraryRatingsAction(libraryId)
        if (!isCurrent) return
        setRatings({
          itemRatings: new Map(response.items.map((rating) => [rating.id, rating])),
          authorRatings: new Map(response.authors.map((rating) => [rating.name, rating]))
        })
      } catch (error) {
        console.error('Failed to load library ratings', error)
      }
    }
    void load()
    return () => {
      isCurrent = false
    }
  }, [enabled, libraryId, reloadCount])

  const reload = useCallback(() => setReloadCount((count) => count + 1), [])

  const value = useMemo(
    () => ({
      showRatings,
      setShowRatings,
      itemRatings: enabled ? ratings.itemRatings : NO_RATINGS,
      authorRatings: enabled ? ratings.authorRatings : NO_RATINGS,
      reload
    }),
    [showRatings, setShowRatings, enabled, ratings, reload]
  )

  return <LibraryRatingsContext.Provider value={value}>{children}</LibraryRatingsContext.Provider>
}

export function useLibraryRatings() {
  return useContext(LibraryRatingsContext)
}
