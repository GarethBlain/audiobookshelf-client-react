'use client'

import { getEntityReviewsAction } from '@/app/actions/reviewActions'
import Btn from '@/components/ui/Btn'
import { useUser } from '@/contexts/UserContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import type { EntityReviewsResponse, OwnReview, RelatedReviewSummary, ReviewEntityType } from '@/types/reviews'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import ReviewModal from './ReviewModal'
import StarRating from './StarRating'

interface ReviewPanelProps {
  entityType: ReviewEntityType
  entityId: string
  /** Book title, author name or series name */
  entityName: string
  /** Used to link related authors and series */
  libraryId: string
  className?: string
}

/**
 * Ratings and reviews for a book, author or series: the user's own (public and private) review,
 * other users' public reviews, and the user's ratings of related authors and series.
 */
export default function ReviewPanel({ entityType, entityId, entityName, libraryId, className }: ReviewPanelProps) {
  const t = useTypeSafeTranslations()
  const { serverSettings, user } = useUser()
  const [data, setData] = useState<EntityReviewsResponse | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const reviewsEnabled = serverSettings?.reviewsEnabled !== false
  const canReview = user.type !== 'guest'

  const loadReviews = useCallback(async () => {
    try {
      setData(await getEntityReviewsAction(entityType, entityId))
    } catch (error) {
      console.error('Failed to load reviews', error)
      setData(null)
    }
  }, [entityType, entityId])

  useEffect(() => {
    if (!reviewsEnabled) return
    void loadReviews()
  }, [loadReviews, reviewsEnabled])

  const handleSaved = useCallback(
    (review: OwnReview | null) => {
      setData((prev) => (prev ? { ...prev, mine: review } : prev))
      // Reload for the updated average
      void loadReviews()
    },
    [loadReviews]
  )

  if (!reviewsEnabled || !data) return null

  const mine = data.mine
  const hasOwnRating = !!(mine?.publicRating || mine?.privateRating)

  return (
    <section aria-label={t('HeaderReviews')} className={mergeClasses('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {hasOwnRating && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {mine?.publicRating ? <StarRating value={mine.publicRating} label={t('LabelReviewPublicRating')} /> : null}
            {mine?.privateRating ? (
              <span className="inline-flex items-center gap-1">
                <span className="material-symbols text-foreground-muted text-sm" aria-hidden>
                  lock
                </span>
                <StarRating value={mine.privateRating} label={t('LabelReviewPrivateRating')} colorClass="text-sky-400" />
              </span>
            ) : null}
          </div>
        )}

        {data.ratingCount > 0 && (
          <p className="text-foreground-muted text-sm">{t('LabelReviewAverage', { 0: data.averageRating ?? 0, count: data.ratingCount })}</p>
        )}

        {canReview && (
          <Btn size="small" onClick={() => setIsModalOpen(true)}>
            {mine ? t('ButtonEditReview') : t('ButtonRateAndReview')}
          </Btn>
        )}
      </div>

      {data.related.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm">
          {data.related.map((related) => (
            <RelatedRating key={`${related.entityType}-${related.entityId}`} related={related} libraryId={libraryId} />
          ))}
        </ul>
      )}

      {mine?.publicReview && <p className="max-w-3xl text-sm whitespace-pre-line">{mine.publicReview}</p>}
      {mine?.privateNotes && (
        <p className="bg-primary/40 border-border max-w-3xl rounded-md border px-3 py-2 text-sm whitespace-pre-line">
          <span className="material-symbols text-foreground-muted pe-1 align-text-bottom text-sm" aria-label={t('HeaderReviewPrivate')}>
            lock
          </span>
          {mine.privateNotes}
        </p>
      )}

      {data.reviews.length > 0 && (
        <div className="flex flex-col gap-3 pt-2">
          <h3 className="text-base font-semibold">{t('HeaderReviewsFromOthers')}</h3>
          {data.reviews.map((review) => (
            <article key={review.id} className="flex max-w-3xl flex-col gap-1">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold">{review.username}</span>
                {review.rating ? <StarRating value={review.rating} label={t('LabelReviewPublicRating')} className="text-sm" /> : null}
              </div>
              {review.review && <p className="text-sm whitespace-pre-line">{review.review}</p>}
            </article>
          ))}
        </div>
      )}

      <ReviewModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        entityType={entityType}
        entityId={entityId}
        entityName={entityName}
        review={mine}
        onSaved={handleSaved}
      />
    </section>
  )
}

function RelatedRating({ related, libraryId }: { related: RelatedReviewSummary; libraryId: string }) {
  const t = useTypeSafeTranslations()
  const href = related.entityType === 'author' ? `/library/${libraryId}/authors/${related.entityId}` : `/library/${libraryId}/series/${related.entityId}`
  const hasAnyRating = related.myPublicRating || related.myPrivateRating || related.ratingCount > 0

  return (
    <li className="flex flex-wrap items-center gap-x-2">
      <span className="text-foreground-muted">{related.entityType === 'author' ? t('LabelAuthor') : t('LabelSeries')}:</span>
      <Link href={href} className="link-underline">
        {related.name}
      </Link>
      {related.myPublicRating ? <StarRating value={related.myPublicRating} label={t('LabelReviewPublicRating')} className="text-sm" /> : null}
      {related.myPrivateRating ? (
        <span className="inline-flex items-center gap-1">
          <span className="material-symbols text-foreground-muted text-xs" aria-hidden>
            lock
          </span>
          <StarRating value={related.myPrivateRating} label={t('LabelReviewPrivateRating')} colorClass="text-sky-400" className="text-sm" />
        </span>
      ) : null}
      {!related.myPublicRating && !related.myPrivateRating && related.ratingCount > 0 && related.averageRating ? (
        <StarRating value={related.averageRating} label={t('LabelReviewAverageRating')} className="text-sm" />
      ) : null}
      {!hasAnyRating && <span className="text-foreground-subdued">{t('LabelReviewNotRated')}</span>}
    </li>
  )
}
