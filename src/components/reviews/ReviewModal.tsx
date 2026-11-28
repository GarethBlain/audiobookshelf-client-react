'use client'

import { deleteReviewAction, saveReviewAction } from '@/app/actions/reviewActions'
import Modal from '@/components/modals/Modal'
import ModalFooter from '@/components/modals/ModalFooter'
import ModalOuterContent from '@/components/modals/ModalOuterContent'
import TextareaInput from '@/components/ui/TextareaInput'
import ConfirmDialog from '@/components/widgets/ConfirmDialog'
import { useLibraryRatings } from '@/contexts/LibraryRatingsContext'
import { useGlobalToast } from '@/contexts/ToastContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import type { OwnReview, ReviewEntityType } from '@/types/reviews'
import { useEffect, useState } from 'react'
import StarRating, { RatingKindIcon } from './StarRating'

/** The server rejects a review or note longer than this */
const MAX_TEXT_LENGTH = 10000

interface ReviewModalProps {
  isOpen: boolean
  onClose: () => void
  entityType: ReviewEntityType
  entityId: string
  /** Book or podcast title, author name or series name */
  entityName: string
  review: OwnReview | null
  onSaved?: (review: OwnReview | null) => void
}

export default function ReviewModal({ isOpen, onClose, entityType, entityId, entityName, review, onSaved }: ReviewModalProps) {
  const t = useTypeSafeTranslations()
  const { showToast } = useGlobalToast()
  const { reload: reloadLibraryRatings } = useLibraryRatings()

  const [processing, setProcessing] = useState(false)
  const [publicRating, setPublicRating] = useState<number | null>(null)
  const [publicReview, setPublicReview] = useState('')
  const [privateRating, setPrivateRating] = useState<number | null>(null)
  const [privateNotes, setPrivateNotes] = useState('')
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setPublicRating(review?.publicRating ?? null)
    setPublicReview(review?.publicReview ?? '')
    setPrivateRating(review?.privateRating ?? null)
    setPrivateNotes(review?.privateNotes ?? '')
  }, [isOpen, review])

  const handleSave = async () => {
    const values = {
      publicRating,
      publicReview: publicReview.trim() || null,
      privateRating,
      privateNotes: privateNotes.trim() || null
    }
    if ([values.publicReview, values.privateNotes].some((text) => text && text.length > MAX_TEXT_LENGTH)) {
      showToast(t('ToastReviewTooLong', { 0: MAX_TEXT_LENGTH.toLocaleString() }), { type: 'error' })
      return
    }

    setProcessing(true)
    try {
      const saved = await saveReviewAction(entityType, entityId, values)
      showToast(t('ToastReviewSaved'), { type: 'success' })
      onSaved?.(saved)
      reloadLibraryRatings()
      onClose()
    } catch (error) {
      console.error('Failed to save review', error)
      showToast(t('ToastReviewSaveFailed'), { type: 'error' })
    } finally {
      setProcessing(false)
    }
  }

  const handleDelete = async () => {
    setShowConfirmDelete(false)
    setProcessing(true)
    try {
      await deleteReviewAction(entityType, entityId)
      showToast(t('ToastReviewDeleted'), { type: 'success' })
      onSaved?.(null)
      reloadLibraryRatings()
      onClose()
    } catch (error) {
      console.error('Failed to delete review', error)
      showToast(t('ToastFailedToDelete'), { type: 'error' })
    } finally {
      setProcessing(false)
    }
  }

  const outerContent = <ModalOuterContent title={entityName}>{t('HeaderReviewEntity', { 0: entityName })}</ModalOuterContent>

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        outerContent={outerContent}
        processing={processing}
        className="sm:max-w-[560px] md:max-w-[640px] lg:max-w-[640px]"
      >
        <div className="flex max-h-[80vh] flex-col text-sm">
          <div className="flex flex-col gap-6 overflow-x-hidden overflow-y-auto p-4 sm:p-6">
            <section className="flex flex-col gap-2" aria-labelledby="review-private-heading">
              <div>
                <h3 id="review-private-heading" className="flex items-center gap-1 text-base font-semibold">
                  <RatingKindIcon kind="private" />
                  {t('HeaderReviewPrivate')}
                </h3>
                <p className="text-foreground-muted text-xs">{t('MessageReviewPrivateHelp')}</p>
              </div>
              <StarRating kind="private" value={privateRating} onChange={setPrivateRating} label={t('LabelReviewPrivateRating')} disabled={processing} />
              <TextareaInput value={privateNotes} onChange={setPrivateNotes} placeholder={t('LabelReviewPrivatePlaceholder')} rows={4} disabled={processing} />
            </section>

            <section className="flex flex-col gap-2" aria-labelledby="review-public-heading">
              <div>
                <h3 id="review-public-heading" className="flex items-center gap-1 text-base font-semibold">
                  <RatingKindIcon kind="public" />
                  {t('HeaderReviewPublic')}
                </h3>
                <p className="text-foreground-muted text-xs">{t('MessageReviewPublicHelp')}</p>
              </div>
              <StarRating kind="public" value={publicRating} onChange={setPublicRating} label={t('LabelReviewPublicRating')} disabled={processing} />
              <TextareaInput value={publicReview} onChange={setPublicReview} placeholder={t('LabelReviewPublicPlaceholder')} rows={5} disabled={processing} />
            </section>
          </div>

          <ModalFooter
            shadow
            destructive={review ? { label: t('ButtonDelete'), onClick: () => setShowConfirmDelete(true), disabled: processing } : undefined}
            secondary={{ label: t('ButtonCancel'), onClick: onClose, disabled: processing }}
            primary={{ label: t('ButtonSave'), onClick: handleSave, disabled: processing, loading: processing }}
          />
        </div>
      </Modal>
      <ConfirmDialog
        isOpen={showConfirmDelete}
        message={t('MessageConfirmDeleteReview', { 0: entityName })}
        yesButtonText={t('ButtonDelete')}
        yesButtonClassName="bg-error text-error-foreground"
        onClose={() => setShowConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </>
  )
}
