'use client'

import Btn from '@/components/ui/Btn'
import { useUser } from '@/contexts/UserContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import type { EntityReviewsResponse, RelatedReviewSummary } from '@/types/reviews'
import Link from 'next/link'
import RatingMark from './RatingMark'
import StarRating from './StarRating'

interface ReviewSummaryProps {
  data: EntityReviewsResponse
  /** Used to link related authors and series */
  libraryId: string
  /** Called when the user asks to rate and review, or to change their review */
  onEditReview: () => void
  /** Called when the user asks to read the reviews */
  onShowReviews: () => void
  /**
   * Set where the page has no reviews section of its own. The row then also has the button to rate and review,
   * a link to the reviews when nobody gave stars, and the ratings of related authors and series.
   */
  standalone?: boolean
  className?: string
}

/**
 * The ratings of a book, podcast, author or series as a row of stars: the user's own ratings, then the average of the other users.
 * Clicking one of the user's own ratings opens their review, clicking the average opens the reviews.
 * Renders nothing when there is nothing to show.
 */
export default function ReviewSummary({ data, libraryId, onEditReview, onShowReviews, standalone, className }: ReviewSummaryProps) {
  const t = useTypeSafeTranslations()
  const { user } = useUser()

  const mine = data.mine
  const hasAverage = data.ratingCount > 0 && !!data.averageRating
  // The reviews listed are the other users' only, so the user's own review is not counted
  const writtenReviewCount = data.reviews.filter((review) => review.review).length
  const hasReviews = !!mine || data.reviews.length > 0
  const canReview = user.type !== 'guest'
  const showReviewsLink = !!standalone && hasReviews && !hasAverage
  const showEditButton = !!standalone && canReview
  const related = standalone ? data.related : []

  // The user's own notes or review show as a row even without stars
  const hasPrivate = !!mine?.privateRating || !!mine?.privateNotes
  const hasPublic = !!mine?.publicRating || !!mine?.publicReview
  const hasRow = hasPrivate || hasPublic || hasAverage || showReviewsLink || showEditButton
  if (!hasRow && !related.length) return null

  return (
    <section aria-label={t('HeaderReviews')} className={mergeClasses('flex flex-col gap-2', className)}>
      {hasRow && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {mine && hasPrivate ? (
            <button type="button" className="inline-flex cursor-pointer items-center" onClick={onEditReview}>
              <StarRating
                kind="private"
                value={mine.privateRating}
                written={mine.privateNotes ? { text: mine.privateNotes } : null}
                label={t('LabelReviewPrivateRating')}
              />
            </button>
          ) : null}
          {mine && hasPublic ? (
            <button type="button" className="inline-flex cursor-pointer items-center" onClick={onEditReview}>
              <StarRating
                kind="public"
                value={mine.publicRating}
                written={mine.publicReview ? { text: mine.publicReview } : null}
                label={t('LabelReviewPublicRating')}
              />
            </button>
          ) : null}

          {hasAverage && (
            <button type="button" className="inline-flex cursor-pointer items-center" onClick={onShowReviews}>
              <StarRating
                kind="average"
                value={data.averageRating}
                count={data.ratingCount}
                written={writtenReviewCount ? { count: writtenReviewCount } : null}
                label={t('LabelReviewAverageRating')}
              />
            </button>
          )}
          {showReviewsLink && (
            <button type="button" className="text-foreground-muted hover:text-foreground cursor-pointer text-sm underline" onClick={onShowReviews}>
              {t('HeaderReviews')}
            </button>
          )}

          {showEditButton && (
            <Btn size="small" onClick={onEditReview}>
              {mine ? t('ButtonEditReview') : t('ButtonRateAndReview')}
            </Btn>
          )}
        </div>
      )}

      {related.length > 0 && (
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {related.map((entry) => (
            <RelatedRating key={`${entry.entityType}-${entry.entityId}`} related={entry} libraryId={libraryId} />
          ))}
        </ul>
      )}
    </section>
  )
}

/** A related author or series by name, leading to its page, with its rating mark after the name */
function RelatedRating({ related, libraryId }: { related: RelatedReviewSummary; libraryId: string }) {
  const t = useTypeSafeTranslations()
  const href = related.entityType === 'author' ? `/library/${libraryId}/authors/${related.entityId}` : `/library/${libraryId}/series/${related.entityId}`

  return (
    <li className="flex flex-wrap items-center gap-x-2">
      <span className="text-foreground-muted">{related.entityType === 'author' ? t('LabelAuthor') : t('LabelSeries')}:</span>
      <span>
        <Link href={href} className="link-underline">
          {related.name}
        </Link>
        <RatingMark rating={related} id={related.entityId} entityType={related.entityType} name={related.name} className="ms-[0.35em]" />
      </span>
    </li>
  )
}
