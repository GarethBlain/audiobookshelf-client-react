'use client'

import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import type { EntityReviewsResponse } from '@/types/reviews'
import StarRating from './StarRating'

/** Number of reviews ReviewList shows: the user's own plus other users' public reviews */
export function getReviewCount(data: EntityReviewsResponse) {
  return data.reviews.length + (data.mine ? 1 : 0)
}

/**
 * The user's own review (public and private parts) followed by other users' public reviews
 */
export default function ReviewList({ data, className }: { data: EntityReviewsResponse; className?: string }) {
  const t = useTypeSafeTranslations()
  const { mine, reviews } = data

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
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <h3 id="review-list-mine" className="text-base font-semibold">
              {t('HeaderYourReview')}
            </h3>
            {mine.publicRating ? <StarRating value={mine.publicRating} label={t('LabelReviewPublicRating')} /> : null}
          </div>
          {mine.publicReview && <p className="max-w-3xl whitespace-pre-line">{mine.publicReview}</p>}
          {(mine.privateRating || mine.privateNotes) && (
            <div className="bg-primary/40 border-border flex max-w-3xl flex-col gap-1 rounded-md border px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols text-foreground-muted text-sm" aria-hidden>
                  lock
                </span>
                <span className="text-foreground-muted">{t('HeaderReviewPrivate')}</span>
                {mine.privateRating ? <StarRating value={mine.privateRating} label={t('LabelReviewPrivateRating')} colorClass="text-sky-400" /> : null}
              </div>
              {mine.privateNotes && <p className="whitespace-pre-line">{mine.privateNotes}</p>}
            </div>
          )}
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
                {review.rating ? <StarRating value={review.rating} label={t('LabelReviewPublicRating')} className="text-sm" /> : null}
              </div>
              {review.review && <p className="whitespace-pre-line">{review.review}</p>}
            </article>
          ))}
        </section>
      )}
    </div>
  )
}
