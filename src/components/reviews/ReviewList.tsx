'use client'

import { removePublicReviewAction } from '@/app/actions/reviewActions'
import IconBtn from '@/components/ui/IconBtn'
import ConfirmDialog from '@/components/widgets/ConfirmDialog'
import { useLibraryRatings } from '@/contexts/LibraryRatingsContext'
import { useGlobalToast } from '@/contexts/ToastContext'
import { useUser } from '@/contexts/UserContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import type { EntityReviewsResponse, PublicReview } from '@/types/reviews'
import { useState } from 'react'
import StarRating, { RatingKindIcon } from './StarRating'

/** Number of reviews ReviewList shows: the user's own plus other users' public reviews */
export function getReviewCount(data: EntityReviewsResponse) {
  return data.reviews.length + (data.mine ? 1 : 0)
}

interface ReviewListProps {
  data: EntityReviewsResponse
  /** Called after an admin removes another user's public review */
  onChanged: () => void
  className?: string
}

/**
 * The user's own review (public and private parts) followed by other users' public reviews.
 * Admins can remove another user's public review.
 */
export default function ReviewList({ data, onChanged, className }: ReviewListProps) {
  const t = useTypeSafeTranslations()
  const { userIsAdminOrUp } = useUser()
  const { showToast } = useGlobalToast()
  const { reload: reloadLibraryRatings } = useLibraryRatings()
  const [reviewToRemove, setReviewToRemove] = useState<PublicReview | null>(null)
  const { mine, reviews } = data

  const handleRemove = async () => {
    if (!reviewToRemove) return
    setReviewToRemove(null)
    try {
      await removePublicReviewAction(reviewToRemove.id)
      onChanged()
      reloadLibraryRatings()
    } catch (error) {
      console.error('Failed to remove review', error)
      showToast(t('ToastFailedToDelete'), { type: 'error' })
    }
  }

  if (!mine && !reviews.length) {
    return (
      <p className={mergeClasses('text-foreground-muted text-sm', className)} role="status">
        {t('MessageNoReviews')}
      </p>
    )
  }

  return (
    <div className={mergeClasses('flex flex-col gap-4 text-sm', className)}>
      {mine && (
        <section className="flex flex-col gap-2" aria-labelledby="review-list-mine">
          <h3 id="review-list-mine" className="text-base font-semibold">
            {t('HeaderYourReview')}
          </h3>
          {(mine.privateRating || mine.privateNotes) && (
            <div className="bg-primary/40 border-border flex max-w-3xl flex-col gap-1 rounded-md border px-3 py-2">
              <div className="flex items-center gap-2">
                <RatingKindIcon kind="private" />
                <span className="text-foreground-muted">{t('HeaderReviewPrivate')}</span>
                {mine.privateRating ? <StarRating kind="private" hideIcon value={mine.privateRating} label={t('LabelReviewPrivateRating')} /> : null}
              </div>
              {mine.privateNotes && <p className="whitespace-pre-line">{mine.privateNotes}</p>}
            </div>
          )}
          {mine.publicRating ? <StarRating kind="public" value={mine.publicRating} label={t('LabelReviewPublicRating')} /> : null}
          {mine.publicReview && <p className="max-w-3xl whitespace-pre-line">{mine.publicReview}</p>}
        </section>
      )}

      {reviews.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="review-list-others">
          <h3 id="review-list-others" className="text-base font-semibold">
            {t('HeaderReviewsFromOthers')}
          </h3>
          {reviews.map((review) => (
            <article key={review.id} className="flex max-w-3xl flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold">{review.username}</span>
                {review.rating ? <StarRating kind="average" value={review.rating} label={t('LabelReviewPublicRating')} /> : null}
                {userIsAdminOrUp && (
                  <IconBtn borderless size="small" ariaLabel={t('LabelRemoveReviewBy', { 0: review.username ?? '' })} onClick={() => setReviewToRemove(review)}>
                    delete
                  </IconBtn>
                )}
              </div>
              {review.review && <p className="whitespace-pre-line">{review.review}</p>}
            </article>
          ))}
        </section>
      )}

      <ConfirmDialog
        isOpen={!!reviewToRemove}
        message={t('MessageConfirmRemovePublicReview', { 0: reviewToRemove?.username ?? '' })}
        yesButtonText={t('ButtonRemove')}
        yesButtonClassName="bg-error text-error-foreground"
        onClose={() => setReviewToRemove(null)}
        onConfirm={handleRemove}
      />
    </div>
  )
}
