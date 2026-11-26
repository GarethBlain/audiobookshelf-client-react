'use client'

import { deleteReviewAction, saveReviewAction } from '@/app/actions/reviewActions'
import Modal from '@/components/modals/Modal'
import ModalFooter from '@/components/modals/ModalFooter'
import ModalOuterContent from '@/components/modals/ModalOuterContent'
import TextareaInput from '@/components/ui/TextareaInput'
import { useGlobalToast } from '@/contexts/ToastContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import type { OwnReview, ReviewEntityType } from '@/types/reviews'
import { useEffect, useState } from 'react'
import StarRating from './StarRating'

interface ReviewModalProps {
  isOpen: boolean
  onClose: () => void
  entityType: ReviewEntityType
  entityId: string
  /** Book title, author name or series name */
  entityName: string
  review: OwnReview | null
  onSaved?: (review: OwnReview | null) => void
}

export default function ReviewModal({ isOpen, onClose, entityType, entityId, entityName, review, onSaved }: ReviewModalProps) {
  const t = useTypeSafeTranslations()
  const { showToast } = useGlobalToast()

  const [processing, setProcessing] = useState(false)
  const [publicRating, setPublicRating] = useState<number | null>(null)
  const [publicReview, setPublicReview] = useState('')
  const [privateRating, setPrivateRating] = useState<number | null>(null)
  const [privateNotes, setPrivateNotes] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setPublicRating(review?.publicRating ?? null)
    setPublicReview(review?.publicReview ?? '')
    setPrivateRating(review?.privateRating ?? null)
    setPrivateNotes(review?.privateNotes ?? '')
  }, [isOpen, review])

  const handleSave = async () => {
    setProcessing(true)
    try {
      const saved = await saveReviewAction(entityType, entityId, {
        publicRating,
        publicReview: publicReview.trim() || null,
        privateRating,
        privateNotes: privateNotes.trim() || null
      })
      showToast(t('ToastReviewSaved'), { type: 'success' })
      onSaved?.(saved)
      onClose()
    } catch (error) {
      console.error('Failed to save review', error)
      showToast(t('ToastReviewSaveFailed'), { type: 'error' })
    } finally {
      setProcessing(false)
    }
  }

  const handleDelete = async () => {
    setProcessing(true)
    try {
      await deleteReviewAction(entityType, entityId)
      showToast(t('ToastReviewDeleted'), { type: 'success' })
      onSaved?.(null)
      onClose()
    } catch (error) {
      console.error('Failed to delete review', error)
      showToast(t('ToastReviewSaveFailed'), { type: 'error' })
    } finally {
      setProcessing(false)
    }
  }

  const outerContent = <ModalOuterContent title={entityName}>{t('HeaderReviewEntity', { 0: entityName })}</ModalOuterContent>

  return (
    <Modal isOpen={isOpen} onClose={onClose} outerContent={outerContent} processing={processing} className="sm:max-w-[560px] md:max-w-[640px] lg:max-w-[640px]">
      <div className="flex max-h-[80vh] flex-col text-sm">
        <div className="flex flex-col gap-6 overflow-x-hidden overflow-y-auto p-4 sm:p-6">
          <section className="flex flex-col gap-2" aria-labelledby="review-public-heading">
            <div>
              <h3 id="review-public-heading" className="text-base font-semibold">
                {t('HeaderReviewPublic')}
              </h3>
              <p className="text-foreground-muted text-xs">{t('MessageReviewPublicHelp')}</p>
            </div>
            <StarRating value={publicRating} onChange={setPublicRating} label={t('LabelReviewPublicRating')} disabled={processing} />
            <TextareaInput value={publicReview} onChange={setPublicReview} placeholder={t('LabelReviewPublicPlaceholder')} rows={5} disabled={processing} />
          </section>

          <section className="flex flex-col gap-2" aria-labelledby="review-private-heading">
            <div>
              <h3 id="review-private-heading" className="flex items-center gap-1 text-base font-semibold">
                <span className="material-symbols text-base" aria-hidden>
                  lock
                </span>
                {t('HeaderReviewPrivate')}
              </h3>
              <p className="text-foreground-muted text-xs">{t('MessageReviewPrivateHelp')}</p>
            </div>
            <StarRating
              value={privateRating}
              onChange={setPrivateRating}
              label={t('LabelReviewPrivateRating')}
              colorClass="text-sky-400"
              disabled={processing}
            />
            <TextareaInput value={privateNotes} onChange={setPrivateNotes} placeholder={t('LabelReviewPrivatePlaceholder')} rows={4} disabled={processing} />
          </section>
        </div>

        <ModalFooter
          shadow
          destructive={review ? { label: t('ButtonDelete'), onClick: handleDelete, disabled: processing } : undefined}
          secondary={{ label: t('ButtonCancel'), onClick: onClose, disabled: processing }}
          primary={{ label: t('ButtonSave'), onClick: handleSave, disabled: processing, loading: processing }}
        />
      </div>
    </Modal>
  )
}
