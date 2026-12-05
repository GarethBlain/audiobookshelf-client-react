'use client'

import Modal from '@/components/modals/Modal'
import ModalOuterContent from '@/components/modals/ModalOuterContent'
import Btn from '@/components/ui/Btn'
import { useUser } from '@/contexts/UserContext'
import { useEntityReviews } from '@/hooks/useEntityReviews'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { ENTITY_TYPE_LABEL_KEYS } from '@/lib/reviewRatings'
import type { EntityReviewsResponse, ReviewEntityType } from '@/types/reviews'
import { useState } from 'react'
import ReviewList from './ReviewList'
import ReviewModal from './ReviewModal'

interface ReviewsModalProps {
  isOpen: boolean
  onClose: () => void
  data: EntityReviewsResponse
  /** Called after the user's review or another user's public review changes */
  onChanged: () => void
}

/**
 * List of reviews, for pages with no room to show them inline and for ratings shown away from what they rate.
 * Says at the top what the reviews are of, the same way the pop-up of a rating mark does, with the button to rate
 * and review it, which opens the user's review over the list.
 */
export default function ReviewsModal({ isOpen, onClose, data, onChanged }: ReviewsModalProps) {
  const t = useTypeSafeTranslations()
  const { user } = useUser()
  const [editing, setEditing] = useState(false)

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        outerContent={<ModalOuterContent>{t('HeaderReviews')}</ModalOuterContent>}
        className="sm:max-w-[560px] md:max-w-[640px] lg:max-w-[640px]"
      >
        <div className="flex max-h-[80vh] flex-col">
          <div className="border-border flex shrink-0 items-center gap-4 border-b px-4 pt-4 pb-3 sm:px-6">
            <div className="min-w-0 flex-1">
              <p cy-id="reviewsModalType" className="text-foreground-muted text-xs tracking-wider uppercase">
                {t(ENTITY_TYPE_LABEL_KEYS[data.entityType])}
              </p>
              <h3 cy-id="reviewsModalName" className="truncate text-lg font-semibold" title={data.name}>
                {data.name}
              </h3>
            </div>
            {user.type !== 'guest' && (
              <Btn size="small" className="shrink-0" onClick={() => setEditing(true)}>
                {data.mine ? t('ButtonEditReview') : t('ButtonRateAndReview')}
              </Btn>
            )}
          </div>
          <div className="overflow-x-hidden overflow-y-auto p-4 sm:p-6">
            <ReviewList data={data} onChanged={onChanged} />
          </div>
        </div>
      </Modal>
      <ReviewModal
        isOpen={editing}
        onClose={() => setEditing(false)}
        entityType={data.entityType}
        entityId={data.entityId}
        entityName={data.name}
        review={data.mine}
        onSaved={onChanged}
      />
    </>
  )
}

interface EntityReviewsModalProps {
  entityType: ReviewEntityType
  entityId: string
  onClose: () => void
}

/** The reviews of a book, podcast, author or series, loaded when it opens. Shows once they have loaded. */
export function EntityReviewsModal({ entityType, entityId, onClose }: EntityReviewsModalProps) {
  const { reviews, reload } = useEntityReviews(entityType, entityId)

  if (!reviews) return null

  return <ReviewsModal isOpen onClose={onClose} data={reviews} onChanged={reload} />
}
