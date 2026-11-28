'use client'

import { useEntityReviews } from '@/hooks/useEntityReviews'
import type { ReviewEntityType } from '@/types/reviews'
import { useState } from 'react'
import ReviewsModal from './ReviewsModal'
import ReviewSummary from './ReviewSummary'

interface ReviewPanelProps {
  entityType: ReviewEntityType
  entityId: string
  /** Book or podcast title, author name or series name */
  entityName: string
  /** Used to link related authors and series */
  libraryId: string
  className?: string
}

/**
 * Ratings row for an author or series, with the reviews themselves in a modal
 */
export default function ReviewPanel({ entityType, entityId, entityName, libraryId, className }: ReviewPanelProps) {
  const { reviews, reload } = useEntityReviews(entityType, entityId)
  const [isReviewsModalOpen, setIsReviewsModalOpen] = useState(false)

  if (!reviews) return null

  return (
    <>
      <ReviewSummary
        className={className}
        data={reviews}
        entityName={entityName}
        libraryId={libraryId}
        onChanged={reload}
        onShowReviews={() => setIsReviewsModalOpen(true)}
      />
      <ReviewsModal isOpen={isReviewsModalOpen} onClose={() => setIsReviewsModalOpen(false)} entityName={entityName} data={reviews} onChanged={reload} />
    </>
  )
}
