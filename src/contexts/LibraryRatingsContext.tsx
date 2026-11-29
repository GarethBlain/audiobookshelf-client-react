'use client'

import { getLibraryRatingsAction } from '@/app/actions/reviewActions'
import { getListRatingKinds } from '@/components/reviews/ratingSortFilterItems'
import { useUser } from '@/contexts/UserContext'
import type { RatingMarkKind } from '@/lib/reviewRatings'
import type { AuthorRating, LibraryRating } from '@/types/reviews'
import { useParams } from 'next/navigation'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/** Where the other display settings of the library are kept in this browser */
const SETTINGS_STORAGE_KEY = 'userSettings'

interface LibraryRatingsContextType {
  /** Whether the user wants ratings shown in lists. Kept in this browser, like the other display settings. */
  showRatings: boolean
  setShowRatings: (showRatings: boolean) => void
  /** Ratings of the current library's books or podcasts, authors and series, by their id */
  ratingsById: Map<string, LibraryRating>
  /** Ratings of the current library's authors by name, for lists that only name a book's authors */
  authorRatingsByName: Map<string, AuthorRating>
  /** Call after a review changes */
  reload: () => void
}

const NO_RATINGS = new Map<string, LibraryRating>()
const NO_AUTHOR_RATINGS = new Map<string, AuthorRating>()

const LibraryRatingsContext = createContext<LibraryRatingsContextType>({
  showRatings: false,
  setShowRatings: () => {},
  ratingsById: NO_RATINGS,
  authorRatingsByName: NO_AUTHOR_RATINGS,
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
  const [ratings, setRatings] = useState({ ratingsById: NO_RATINGS, authorRatingsByName: NO_AUTHOR_RATINGS })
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
          ratingsById: new Map([...response.items, ...response.authors, ...response.series].map((rating) => [rating.id, rating])),
          authorRatingsByName: new Map(response.authors.map((rating) => [rating.name, rating]))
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
      ratingsById: enabled ? ratings.ratingsById : NO_RATINGS,
      authorRatingsByName: enabled ? ratings.authorRatingsByName : NO_AUTHOR_RATINGS,
      reload
    }),
    [showRatings, setShowRatings, enabled, ratings, reload]
  )

  return <LibraryRatingsContext.Provider value={value}>{children}</LibraryRatingsContext.Provider>
}

export function useLibraryRatings() {
  return useContext(LibraryRatingsContext)
}

const NO_KINDS: RatingMarkKind[] = []

const ListRatingKindsContext = createContext<RatingMarkKind[]>(NO_KINDS)

interface ListRatingKindsProviderProps {
  /** What the list is sorted by */
  sortBy?: string
  /** What the list is filtered by, as kept in the library settings */
  filterBy?: string
  children: React.ReactNode
}

/** Tells the cards of a list which kinds of rating the list is sorted or filtered by, so they can show those ratings */
export function ListRatingKindsProvider({ sortBy, filterBy, children }: ListRatingKindsProviderProps) {
  const { ratingsById } = useLibraryRatings()
  const hasRatings = ratingsById.size > 0
  const kinds = useMemo(() => (hasRatings ? getListRatingKinds(sortBy, filterBy) : NO_KINDS), [hasRatings, sortBy, filterBy])

  return <ListRatingKindsContext.Provider value={kinds}>{children}</ListRatingKindsContext.Provider>
}

/** The kinds of rating the surrounding list is sorted or filtered by. Empty outside such a list. */
export function useListRatingKinds() {
  return useContext(ListRatingKindsContext)
}
