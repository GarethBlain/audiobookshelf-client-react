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
  /** Heads the pop-up, to say whose rating this is where a line names several authors or a name is cut short */
  heading?: string
  className?: string
}

/**
 * The one rating shown for a book, podcast, author or series in a list, with all of its ratings in a pop-up.
 * It goes after the name of what it rates. Renders nothing when there is no rating.
 */
export default function RatingMark({ rating, heading, className }: RatingMarkProps) {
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
      className={mergeClasses('inline', className)}
      text={
        <>
          {heading && <span className="block font-semibold">{heading}</span>}
          {lines.map((line) => (
            <StarRating key={line.kind} kind={line.kind} value={line.value} count={line.count} label={t(KIND_LABELS[line.kind])} className="flex" />
          ))}
        </>
      }
    >
      <StarRating short kind={mark.kind} value={mark.value} label={t(KIND_LABELS[mark.kind])} />
    </TooltipCore>
  )
}

/** The rating mark of a book, podcast, author or series, shown at the end of its name on a card */
export function EntityRatingMark({ id, heading, className }: { id: string | undefined; heading?: string; className?: string }) {
  const { ratingsById } = useLibraryRatings()
  return <RatingMark rating={id ? ratingsById.get(id) : undefined} heading={heading} className={className} />
}

/** A card's author line with each author's rating mark after their name */
export function RatedAuthorLine({ text, media }: { text: string; media: LibraryItem['media'] }) {
  const { authorRatingsByName: authorRatings } = useLibraryRatings()
  const authorLine = 'authorName' in media.metadata ? media.metadata.authorName : null

  // The line can show something else, such as "Last, First" names while sorting by author
  if (!authorRatings.size || !authorLine || text !== authorLine) return text

  return splitAuthorLine(text).map((name, index) => (
    <Fragment key={index}>
      {index > 0 && ', '}
      {name}
      <RatingMark rating={authorRatings.get(name)} heading={name} className="ms-[0.25em]" />
    </Fragment>
  ))
}
