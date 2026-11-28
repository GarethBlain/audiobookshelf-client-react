'use client'

import Btn from '@/components/ui/Btn'
import { useUser } from '@/contexts/UserContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import type { EntityReviewsResponse, RelatedReviewSummary } from '@/types/reviews'
import Link from 'next/link'
import { useState } from 'react'
import ReviewModal from './ReviewModal'
import StarRating from './StarRating'

interface ReviewSummaryProps {
  data: EntityReviewsResponse
  /** Book or podcast title, author name or series name */
  entityName: string
  /** Used to link related authors and series */
  libraryId: string
  /** Called after the user saves or deletes their review */
  onChanged: () => void
  /** Called when the user asks to read the reviews */
  onShowReviews: () => void
  className?: string
}

/**
 * Compact ratings row for a book, podcast, author or series: the user's own ratings, the public average,
 * the button to rate and review, and the user's ratings of related authors and series.
 */
export default function ReviewSummary({ data, entityName, libraryId, onChanged, onShowReviews, className }: ReviewSummaryProps) {
  const t = useTypeSafeTranslations()
  const { user } = useUser()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const mine = data.mine
  const hasReviews = !!mine || data.reviews.length > 0

  return (
    <section aria-label={t('HeaderReviews')} className={mergeClasses('flex flex-col gap-2', className)}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {mine?.publicRating ? <StarRating value={mine.publicRating} label={t('LabelReviewPublicRating')} /> : null}
        {mine?.privateRating ? (
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols text-foreground-muted text-sm" aria-hidden>
              lock
            </span>
            <StarRating value={mine.privateRating} label={t('LabelReviewPrivateRating')} colorClass="text-sky-400" />
          </span>
        ) : null}

        {hasReviews && (
          <button type="button" className="text-foreground-muted hover:text-foreground text-sm underline" onClick={onShowReviews}>
            {data.ratingCount > 0 ? t('LabelReviewAverage', { 0: data.averageRating ?? 0, count: data.ratingCount }) : t('HeaderReviews')}
          </button>
        )}

        {user.type !== 'guest' && (
          <Btn size="small" onClick={() => setIsModalOpen(true)}>
            {mine ? t('ButtonEditReview') : t('ButtonRateAndReview')}
          </Btn>
        )}
      </div>

      {data.related.length > 0 && (
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {data.related.map((related) => (
            <RelatedRating key={`${related.entityType}-${related.entityId}`} related={related} libraryId={libraryId} />
          ))}
        </ul>
      )}

      <ReviewModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        entityType={data.entityType}
        entityId={data.entityId}
        entityName={entityName}
        review={mine}
        onSaved={onChanged}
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
