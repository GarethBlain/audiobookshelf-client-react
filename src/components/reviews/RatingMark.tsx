'use client'

import { TooltipCore } from '@/components/ui/Tooltip'
import { useLibraryRatings } from '@/contexts/LibraryRatingsContext'
import { usePrimaryInputCanHover } from '@/hooks/useMediaQuery'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import { getRatingMark, splitAuthorLine, type RatingMarkKind } from '@/lib/reviewRatings'
import type { LibraryItem } from '@/types/api'
import type { LibraryRating } from '@/types/reviews'
import { Fragment } from 'react'
import StarRating from './StarRating'

const KIND_LABELS = {
  private: 'LabelReviewPrivateRating',
  public: 'LabelReviewPublicRating',
  average: 'LabelReviewAverageRating'
} as const satisfies Record<RatingMarkKind, string>

interface RatingMarkProps {
  rating: LibraryRating | undefined
  /** Makes this the mark shown in front of an author's name: the number then a star, with the name heading the pop-up */
  authorName?: string
  className?: string
}

/**
 * The one rating shown for a book, podcast or author in a list, with all of its ratings in a pop-up.
 * Renders nothing when there is no rating.
 */
export default function RatingMark({ rating, authorName, className }: RatingMarkProps) {
  const t = useTypeSafeTranslations()
  const primaryInputCanHover = usePrimaryInputCanHover()
  const mark = getRatingMark(rating)
  if (!rating || !mark) return null

  // Always in the order the mark falls back through: private, public, average
  const lines: { kind: RatingMarkKind; value: number; count?: number }[] = []
  if (rating.myPrivateRating) lines.push({ kind: 'private', value: rating.myPrivateRating })
  if (rating.myPublicRating) lines.push({ kind: 'public', value: rating.myPublicRating })
  if (rating.averageRating) lines.push({ kind: 'average', value: rating.averageRating, count: rating.ratingCount })

  return (
    <TooltipCore
      lazy
      inline
      position="bottom"
      openOnClick={!primaryInputCanHover}
      tooltipClassName="text-start"
      className={mergeClasses('inline-flex items-center', className)}
      text={
        <>
          {authorName && <span className="block font-semibold">{authorName}</span>}
          {lines.map((line) => (
            <StarRating key={line.kind} kind={line.kind} value={line.value} count={line.count} label={t(KIND_LABELS[line.kind])} className="flex" />
          ))}
        </>
      }
    >
      <StarRating short numberFirst={!!authorName} kind={mark.kind} value={mark.value} label={t(KIND_LABELS[mark.kind])} />
    </TooltipCore>
  )
}

/** The rating mark of a book or podcast, shown at the end of its title on a card */
export function ItemRatingMark({ media, className }: { media: LibraryItem['media']; className?: string }) {
  const { itemRatings } = useLibraryRatings()
  return <RatingMark rating={media.id ? itemRatings.get(media.id) : undefined} className={className} />
}

/** A card's author line with each author's rating mark in front of their name */
export function RatedAuthorLine({ text, media }: { text: string; media: LibraryItem['media'] }) {
  const { authorRatings } = useLibraryRatings()
  const authorLine = 'authorName' in media.metadata ? media.metadata.authorName : null

  // The line can show something else, such as "Last, First" names while sorting by author
  if (!authorRatings.size || !authorLine || text !== authorLine) return text

  return splitAuthorLine(text).map((name, index) => (
    <Fragment key={index}>
      {index > 0 && ', '}
      <RatingMark rating={authorRatings.get(name)} authorName={name} className="me-[0.25em]" />
      {name}
    </Fragment>
  ))
}
