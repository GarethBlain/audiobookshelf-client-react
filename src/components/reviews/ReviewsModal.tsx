'use client'

import Modal from '@/components/modals/Modal'
import ModalOuterContent from '@/components/modals/ModalOuterContent'
import type { EntityReviewsResponse } from '@/types/reviews'
import ReviewList from './ReviewList'

interface ReviewsModalProps {
  isOpen: boolean
  onClose: () => void
  /** Book or podcast title, author name or series name */
  entityName: string
  data: EntityReviewsResponse
  /** Called after an admin removes another user's public review */
  onChanged: () => void
}

/**
 * List of reviews, for pages with no room to show them inline
 */
export default function ReviewsModal({ isOpen, onClose, entityName, data, onChanged }: ReviewsModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      outerContent={<ModalOuterContent>{entityName}</ModalOuterContent>}
      className="sm:max-w-[560px] md:max-w-[640px] lg:max-w-[640px]"
    >
      <div className="max-h-[80vh] overflow-x-hidden overflow-y-auto p-4 sm:p-6">
        <ReviewList data={data} onChanged={onChanged} />
      </div>
    </Modal>
  )
}
