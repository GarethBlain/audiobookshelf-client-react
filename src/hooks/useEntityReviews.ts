'use client'

import { getEntityReviewsAction } from '@/app/actions/reviewActions'
import { useUser } from '@/contexts/UserContext'
import type { EntityReviewsResponse, ReviewEntityType } from '@/types/reviews'
import { useCallback, useEffect, useState } from 'react'

/**
 * Loads the ratings and reviews of a book, author or series.
 * `reviews` is null while loading, when reviews are disabled on the server or when there is no entity.
 */
export function useEntityReviews(entityType: ReviewEntityType, entityId: string | null | undefined) {
  const { serverSettings } = useUser()
  const [reviews, setReviews] = useState<EntityReviewsResponse | null>(null)
  const enabled = serverSettings?.reviewsEnabled !== false && !!entityId

  const reload = useCallback(async () => {
    if (!entityId) return
    try {
      setReviews(await getEntityReviewsAction(entityType, entityId))
    } catch (error) {
      console.error('Failed to load reviews', error)
      setReviews(null)
    }
  }, [entityType, entityId])

  useEffect(() => {
    if (enabled) void reload()
  }, [enabled, reload])

  return { reviews: enabled ? reviews : null, reload }
}
