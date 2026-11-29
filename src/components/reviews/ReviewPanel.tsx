'use client'

import { useEntityReviews } from '@/hooks/useEntityReviews'
import type { ReviewEntityType } from '@/types/reviews'
import { useState } from 'react'
import ReviewModal from './ReviewModal'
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
 * Ratings row for an author or series, with the button to rate and review and the reviews themselves in a modal
 */
export default function ReviewPanel({ entityType, entityId, entityName, libraryId, className }: ReviewPanelProps) {
  const { reviews, reload } = useEntityReviews(entityType, entityId)
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false)
  const [isReviewsModalOpen, setIsReviewsModalOpen] = useState(false)

  if (!reviews) return null

  return (
    <>
      <ReviewSummary
        standalone
        className={className}
        data={reviews}
        libraryId={libraryId}
        onEditReview={() => setIsReviewModalOpen(true)}
        onShowReviews={() => setIsReviewsModalOpen(true)}
      />
      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        entityType={entityType}
        entityId={entityId}
        entityName={entityName}
        review={reviews.mine}
        onSaved={reload}
      />
      <ReviewsModal isOpen={isReviewsModalOpen} onClose={() => setIsReviewsModalOpen(false)} entityName={entityName} data={reviews} onChanged={reload} />
    </>
  )
}
