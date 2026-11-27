'use client'

import Modal from '@/components/modals/Modal'
import ModalOuterContent from '@/components/modals/ModalOuterContent'
import type { EntityReviewsResponse } from '@/types/reviews'
import ReviewList from './ReviewList'

interface ReviewsModalProps {
  isOpen: boolean
  onClose: () => void
  /** Book title, author name or series name */
  entityName: string
  data: EntityReviewsResponse
}

/**
 * Read-only list of reviews, for pages with no room to show them inline
 */
export default function ReviewsModal({ isOpen, onClose, entityName, data }: ReviewsModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      outerContent={<ModalOuterContent>{entityName}</ModalOuterContent>}
      className="sm:max-w-[560px] md:max-w-[640px] lg:max-w-[640px]"
    >
      <div className="max-h-[80vh] overflow-x-hidden overflow-y-auto p-4 sm:p-6">
        <ReviewList data={data} />
      </div>
    </Modal>
  )
}
