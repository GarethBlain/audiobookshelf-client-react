'use client'

import SkeletonBar from '@/components/ui/SkeletonBar'
import { TooltipCore } from '@/components/ui/Tooltip'
import { useLibraryRatings, useListRatingKinds } from '@/contexts/LibraryRatingsContext'
import { usePrimaryInputCanHover } from '@/hooks/useMediaQuery'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import { findRatedAuthors, getRatingMark, getRatingValues, RATING_KINDS, RATING_LABEL_KEYS } from '@/lib/reviewRatings'
import type { LibraryItem } from '@/types/api'
import type { EntityRatings, RelatedReviewSummary } from '@/types/reviews'
import { Fragment } from 'react'
import StarRating from './StarRating'

interface RatingTooltipProps {
  rating: EntityRatings
  /** Heads the pop-up, to say whose rating this is where a line names several authors or a name is cut short */
  heading?: string
  className?: string
  children: React.ReactNode
}

/** The pop-up with every rating of a book, podcast, author or series, always in the order private, public, average */
function RatingTooltip({ rating, heading, className, children }: RatingTooltipProps) {
  const t = useTypeSafeTranslations()
  const primaryInputCanHover = usePrimaryInputCanHover()
  const values = getRatingValues(rating)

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
          {RATING_KINDS.map((kind) => {
            const value = values[kind]
            if (!value) return null
            return (
              <StarRating
                inPopup
                key={kind}
                kind={kind}
                value={value}
                count={kind === 'average' ? rating.ratingCount : undefined}
                label={t(RATING_LABEL_KEYS[kind])}
                className="flex"
              />
            )
          })}
        </>
      }
    >
      {children}
    </TooltipCore>
  )
}

interface RatingMarkProps {
  rating: EntityRatings | undefined
  heading?: string
  className?: string
}

/**
 * The one rating shown after the name of a book, podcast, author or series: the user's private rating, else their
 * public rating, else the average of the other users. All of its ratings are in a pop-up. It shows the same rating
 * and the same pop-up wherever it is used. Renders nothing when there is no rating.
 */
export default function RatingMark({ rating, heading, className }: RatingMarkProps) {
  const t = useTypeSafeTranslations()
  const mark = getRatingMark(rating)
  if (!rating || !mark) return null

  return (
    <RatingTooltip rating={rating} heading={heading} className={className}>
      <StarRating short kind={mark.kind} value={mark.value} label={t(RATING_LABEL_KEYS[mark.kind])} />
    </RatingTooltip>
  )
}

interface RelatedRatingMarkProps {
  /** The ratings of the authors and series related to what the page shows, as loaded with its reviews */
  related: RelatedReviewSummary[] | undefined
  /** Id of the author or series */
  id: string
  className?: string
}

/** The rating mark of an author or series, shown at the end of its name on the page of one of its books */
export function RelatedRatingMark({ related, id, className }: RelatedRatingMarkProps) {
  return <RatingMark rating={related?.find((entry) => entry.entityId === id)} className={className} />
}

interface EntityRatingMarkProps {
  id: string | undefined
  heading?: string
  className?: string
}

/** The rating mark of a book, podcast, author or series, shown at the end of its name on a card */
export function EntityRatingMark({ id, heading, className }: EntityRatingMarkProps) {
  const { ratingsById } = useLibraryRatings()

  return <RatingMark rating={id ? ratingsById.get(id) : undefined} heading={heading} className={className} />
}

interface EntityRatingLinesProps {
  id: string | undefined
  /** Keeps the room of every line without showing a rating, so a placeholder card is as tall as a real one */
  isSkeleton?: boolean
  className?: string
}

/**
 * The ratings a list is sorted or filtered by, each as a row of stars on a line of its own under the name on a card.
 * Renders nothing outside such a list.
 */
export function EntityRatingLines({ id, isSkeleton, className }: EntityRatingLinesProps) {
  const t = useTypeSafeTranslations()
  const { ratingsById } = useLibraryRatings()
  const listKinds = useListRatingKinds()
  const rating = id ? ratingsById.get(id) : undefined
  const values = rating ? getRatingValues(rating) : null

  return listKinds.map((kind) => {
    const label = t(RATING_LABEL_KEYS[kind])
    const lineClassName = mergeClasses('flex', className)

    if (isSkeleton) {
      return (
        <p key={kind} className={lineClassName} style={{ fontSize: '0.8em' }} aria-hidden>
          <SkeletonBar inline className="inline-flex">
            <StarRating kind={kind} value={null} label={label} className="invisible" />
          </SkeletonBar>
        </p>
      )
    }

    if (!rating || !values?.[kind]) return null
    return (
      <p key={kind} cy-id="ratingLine" className={lineClassName} style={{ fontSize: '0.8em' }}>
        <StarRating kind={kind} value={values[kind]} count={kind === 'average' ? rating.ratingCount : undefined} label={label} />
      </p>
    )
  })
}

/** A card's author line with each author's rating mark after their name */
export function RatedAuthorLine({ text, media }: { text: string; media: LibraryItem['media'] }) {
  const { authorRatingsByName } = useLibraryRatings()
  const authorLine = 'authorName' in media.metadata ? media.metadata.authorName : null
  if (!authorRatingsByName.size || !authorLine) return text

  // The line shows the same authors as "Last, First" names while sorting by them, or something else, such as a year.
  // Only the authors of this book are looked for, so a name is not taken for another author who is not on it.
  let pieces = findRatedAuthors(authorLine, authorRatingsByName)
  if (text !== authorLine) {
    const authorsOfBook = pieces.flatMap((piece) => (piece.author?.lastFirst ? [piece.author] : []))
    pieces = findRatedAuthors(text, new Map(authorsOfBook.map((author) => [author.lastFirst as string, author])))
  }

  return pieces.map((piece, index) => (
    <Fragment key={index}>
      {index > 0 && ', '}
      {piece.text}
      <RatingMark rating={piece.author} heading={piece.author?.name} className="ms-[0.25em]" />
    </Fragment>
  ))
}
