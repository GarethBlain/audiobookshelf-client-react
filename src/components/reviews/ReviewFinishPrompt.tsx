'use client'

import { getEntityReviewsAction, getReviewSettingsAction } from '@/app/actions/reviewActions'
import { useMediaContext } from '@/contexts/MediaContext'
import { useSocketEvent } from '@/contexts/SocketContext'
import { useUser } from '@/contexts/UserContext'
import type { MediaProgress } from '@/types/api'
import type { OwnReview } from '@/types/reviews'
import { useCallback, useEffect, useRef, useState } from 'react'
import ReviewModal from './ReviewModal'

interface FinishedBook {
  bookId: string
  title: string
  review: OwnReview | null
}

/**
 * Asks the user to rate a book when it finishes playing in this web player.
 * Not shown if the book is already rated, the user turned the prompt off, or reviews are disabled.
 */
export default function ReviewFinishPrompt() {
  const { serverSettings, user } = useUser()
  const { streamLibraryItem } = useMediaContext()
  const [finishedBook, setFinishedBook] = useState<FinishedBook | null>(null)

  // The player can close before the finished progress arrives, so remember the last book streamed
  const lastStreamedBookRef = useRef<{ bookId: string; title: string } | null>(null)
  const promptedBookIdsRef = useRef(new Set<string>())

  useEffect(() => {
    if (streamLibraryItem?.mediaType === 'book' && streamLibraryItem.media?.id) {
      lastStreamedBookRef.current = { bookId: streamLibraryItem.media.id, title: streamLibraryItem.media.metadata.title ?? '' }
    }
  }, [streamLibraryItem])

  const handleProgressUpdated = useCallback(
    async (payload: { data?: MediaProgress | null }) => {
      const progress = payload?.data
      const lastStreamed = lastStreamedBookRef.current
      if (serverSettings?.reviewsEnabled === false || user.type === 'guest') return
      if (!progress?.isFinished || !lastStreamed || progress.mediaItemId !== lastStreamed.bookId) return
      if (promptedBookIdsRef.current.has(lastStreamed.bookId)) return
      promptedBookIdsRef.current.add(lastStreamed.bookId)

      try {
        const [settings, reviews] = await Promise.all([getReviewSettingsAction(), getEntityReviewsAction('book', lastStreamed.bookId)])
        if (!settings.promptOnFinish) return
        if (reviews.mine?.publicRating || reviews.mine?.privateRating) return
        setFinishedBook({ ...lastStreamed, review: reviews.mine })
      } catch (error) {
        console.error('Failed to check review prompt', error)
      }
    },
    [serverSettings?.reviewsEnabled, user.type]
  )

  useSocketEvent<{ data?: MediaProgress | null }>('user_item_progress_updated', handleProgressUpdated, [handleProgressUpdated])

  if (!finishedBook) return null

  return (
    <ReviewModal
      isOpen
      onClose={() => setFinishedBook(null)}
      entityType="book"
      entityId={finishedBook.bookId}
      entityName={finishedBook.title}
      review={finishedBook.review}
    />
  )
}
