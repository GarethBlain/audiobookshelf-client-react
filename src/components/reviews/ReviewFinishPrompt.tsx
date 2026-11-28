'use client'

import { getEntityReviewsAction } from '@/app/actions/reviewActions'
import { useMediaContext } from '@/contexts/MediaContext'
import { useUser } from '@/contexts/UserContext'
import { getBookIdToRate } from '@/lib/reviewPrompt'
import type { MediaProgress } from '@/types/api'
import type { OwnReview } from '@/types/reviews'
import { useEffect, useRef, useState } from 'react'
import ReviewModal from './ReviewModal'

interface PromptBook {
  bookId: string
  title: string
  review: OwnReview | null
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

  const shouldPrompt = serverSettings.reviewsEnabled && user.type !== 'guest' && user.reviewPromptOnFinish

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

  // The user's media progress before it last changed
  const previousProgressRef = useRef<MediaProgress[] | null>(null)

  useEffect(() => {
    const previousProgress = previousProgressRef.current
    const mediaProgress = user.mediaProgress ?? []
    previousProgressRef.current = mediaProgress
    if (!previousProgress || !shouldPrompt) return

    const bookId = getBookIdToRate(previousProgress, mediaProgress, leftPlayerAtRef.current, document.visibilityState === 'visible')
    if (!bookId) return

    const promptIfUnrated = async () => {
      try {
        const reviews = await getEntityReviewsAction('book', bookId)
        if (reviews.mine?.publicRating || reviews.mine?.privateRating) return
        setPromptBook((open) => open ?? { bookId, title: reviews.name, review: reviews.mine })
      } catch (error) {
        console.error('Failed to check review prompt', error)
      }
    }
    void promptIfUnrated()
  }, [user.mediaProgress, shouldPrompt])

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
