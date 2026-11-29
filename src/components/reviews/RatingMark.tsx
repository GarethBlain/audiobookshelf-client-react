'use client'

import SkeletonBar from '@/components/ui/SkeletonBar'
import { TooltipCore } from '@/components/ui/Tooltip'
import { useLibraryRatings, useListRatingKinds } from '@/contexts/LibraryRatingsContext'
import { usePrimaryInputCanHover } from '@/hooks/useMediaQuery'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import { getRatingMark, getRatingValues, RATING_KINDS, RATING_LABEL_KEYS, splitAuthorLine, type RatingMarkKind } from '@/lib/reviewRatings'
import type { LibraryItem } from '@/types/api'
import type { LibraryRating } from '@/types/reviews'
import { Fragment } from 'react'
import StarRating from './StarRating'

interface RatingTooltipProps {
  rating: LibraryRating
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
  rating: LibraryRating | undefined
  /** The kinds of rating to try, in order. The first one there is a rating for is shown. */
  kinds?: RatingMarkKind[]
  heading?: string
  className?: string
}

/**
 * The one rating shown for a book, podcast, author or series in a list, with all of its ratings in a pop-up.
 * It goes after the name of what it rates. Renders nothing when there is no rating.
 */
export default function RatingMark({ rating, kinds, heading, className }: RatingMarkProps) {
  const t = useTypeSafeTranslations()
  const mark = getRatingMark(rating, kinds)
  if (!rating || !mark) return null

  return (
    <RatingTooltip rating={rating} heading={heading} className={className}>
      <StarRating short kind={mark.kind} value={mark.value} label={t(RATING_LABEL_KEYS[mark.kind])} />
    </RatingTooltip>
  )
}

interface EntityRatingMarkProps {
  id: string | undefined
  /** Set where the card also has `EntityRatingLines`, so the mark leaves out what those lines show */
  hasRatingLines?: boolean
  /** Set where the list is sorted or filtered by the ratings of something else, such as the books inside a collapsed series */
  ignoresList?: boolean
  heading?: string
  className?: string
}

/**
 * The rating mark of a book, podcast, author or series, shown at the end of its name on a card. In a list sorted or
 * filtered by a kind of rating, the mark shows that kind, unless the card shows it on a line of its own.
 */
export function EntityRatingMark({ id, hasRatingLines, ignoresList, heading, className }: EntityRatingMarkProps) {
  const { ratingsById } = useLibraryRatings()
  const listKinds = useListRatingKinds()
  const kinds = ignoresList ? RATING_KINDS : hasRatingLines ? RATING_KINDS.filter((kind) => !listKinds.includes(kind)) : [...listKinds, ...RATING_KINDS]

  return <RatingMark rating={id ? ratingsById.get(id) : undefined} kinds={kinds} heading={heading} className={className} />
}

interface EntityRatingLinesProps {
  id: string | undefined
  /** Keeps the room of every line without showing a rating, so a placeholder card is as tall as a real one */
  isSkeleton?: boolean
  className?: string
}

/**
 * The ratings a list is sorted or filtered by, each on a line of its own under the name on a card.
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
        <RatingTooltip rating={rating} className="inline-flex">
          <StarRating kind={kind} value={values[kind]} count={kind === 'average' ? rating.ratingCount : undefined} label={label} />
        </RatingTooltip>
      </p>
    )
  })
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
