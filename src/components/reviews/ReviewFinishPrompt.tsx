'use client'

import { getEntityReviewsAction, getReviewSettingsAction } from '@/app/actions/reviewActions'
import { useMediaContext } from '@/contexts/MediaContext'
import { useUser } from '@/contexts/UserContext'
import type { MediaProgress } from '@/types/api'
import type { OwnReview } from '@/types/reviews'
import { useEffect, useRef, useState } from 'react'
import ReviewModal from './ReviewModal'

interface PromptBook {
  bookId: string
  title: string
  review: OwnReview | null
}

/** A book that left this tab's player this recently still counts as played here, as the player can close before its finished progress arrives */
const PLAYER_CLOSED_GRACE_MS = 10000

/** The user is done with a book once it is finished or removed from continue listening */
function isDone(progress: MediaProgress) {
  return progress.isFinished || !!progress.hideFromContinueListening
}

/**
 * Asks the user to rate a book when they are done with it: it finished playing, was marked as finished or was removed from continue listening.
 * Only asks in the tab the user is looking at or the tab that played the book.
 * Not shown if the book is already rated, the user turned the prompt off, or reviews are disabled.
 */
export default function ReviewFinishPrompt() {
  const { serverSettings, user } = useUser()
  const { streamLibraryItem } = useMediaContext()
  const [promptBook, setPromptBook] = useState<PromptBook | null>(null)

  const canReview = serverSettings?.reviewsEnabled !== false && user.type !== 'guest'

  // When each library item left this tab's player, null while it is loaded
  const leftPlayerAtRef = useRef(new Map<string, number | null>())
  const streamLibraryItemId = streamLibraryItem?.id

  useEffect(() => {
    if (!streamLibraryItemId) return
    const leftPlayerAt = leftPlayerAtRef.current
    leftPlayerAt.set(streamLibraryItemId, null)
    return () => {
      leftPlayerAt.set(streamLibraryItemId, Date.now())
    }
  }, [streamLibraryItemId])

  // Whether the user was done with each book the last time their progress changed, by media progress id
  const wasDoneRef = useRef<Map<string, boolean> | null>(null)

  useEffect(() => {
    const wasDone = wasDoneRef.current
    const bookProgress = (user.mediaProgress ?? []).filter((progress) => progress.mediaItemType === 'book' && progress.mediaItemId)
    wasDoneRef.current = new Map(bookProgress.map((progress) => [progress.id, isDone(progress)]))
    if (!wasDone || !canReview) return

    // Several books changing at once is a batch update, which the finished-unrated shelf covers
    const newlyDone = bookProgress.filter((progress) => isDone(progress) && !wasDone.get(progress.id))
    if (newlyDone.length !== 1) return
    const { mediaItemId: bookId, libraryItemId } = newlyDone[0]
    if (!bookId) return

    const leftPlayerAt = leftPlayerAtRef.current.get(libraryItemId)
    const playedHere = leftPlayerAt === null || (leftPlayerAt !== undefined && Date.now() - leftPlayerAt < PLAYER_CLOSED_GRACE_MS)
    if (document.visibilityState !== 'visible' && !playedHere) return

    const promptIfUnrated = async () => {
      try {
        const settings = await getReviewSettingsAction()
        if (!settings.promptOnFinish) return
        const reviews = await getEntityReviewsAction('book', bookId)
        if (reviews.mine?.publicRating || reviews.mine?.privateRating) return
        setPromptBook((open) => open ?? { bookId, title: reviews.name, review: reviews.mine })
      } catch (error) {
        console.error('Failed to check review prompt', error)
      }
    }
    void promptIfUnrated()
  }, [user.mediaProgress, canReview])

  if (!promptBook) return null

  return (
    <ReviewModal
      isOpen
      onClose={() => setPromptBook(null)}
      entityType="book"
      entityId={promptBook.bookId}
      entityName={promptBook.title}
      review={promptBook.review}
    />
  )
}
