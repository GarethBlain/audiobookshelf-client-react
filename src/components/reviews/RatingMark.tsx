'use client'

import SkeletonBar from '@/components/ui/SkeletonBar'
import { TooltipCore } from '@/components/ui/Tooltip'
import { useBookshelfSelectionOptional } from '@/contexts/BookshelfSelectionContext'
import { useLibrary } from '@/contexts/LibraryContext'
import { useLibraryRatings, useListRatingKinds } from '@/contexts/LibraryRatingsContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import {
  ENTITY_TYPE_LABEL_KEYS,
  findRatedAuthors,
  getRatingMark,
  getRatingValues,
  RATING_KINDS,
  getWrittenReviews,
  RATING_LABEL_KEYS
} from '@/lib/reviewRatings'
import type { LibraryItem } from '@/types/api'
import type { EntityRatings, RelatedReviewSummary, ReviewEntityType } from '@/types/reviews'
import { Fragment } from 'react'
import { EntityReviewsModal } from './ReviewsModal'
import StarRating, { getRatingDescription } from './StarRating'

/** What a rating mark is the rating of, named at the top of its pop-up */
interface RatedEntity {
  /** Id of the book, podcast, author or series */
  id: string
  entityType: ReviewEntityType
  /** Book or podcast title, author name or series name */
  name: string
}

interface RatingTooltipProps extends Omit<RatedEntity, 'id'> {
  rating: EntityRatings
  className?: string
  children: React.ReactNode
}

/**
 * The pop-up with every rating of a book, podcast, author or series: what it is and its name, then each rating with
 * a speech bubble where it has words with it, and whose it is in words, always in the order private, public, average
 */
function RatingTooltip({ rating, entityType, name, className, children }: RatingTooltipProps) {
  const t = useTypeSafeTranslations()
  const values = getRatingValues(rating)

  return (
    <TooltipCore
      lazy
      inline
      position="bottom"
      tooltipClassName="text-start"
      className={mergeClasses('inline', className)}
      text={
        <>
          <span cy-id="ratingPopupType" className="text-foreground-muted block text-[0.75em] tracking-wider uppercase">
            {t(ENTITY_TYPE_LABEL_KEYS[entityType])}
          </span>
          <span cy-id="ratingPopupName" className="border-foreground/20 mb-1 block border-b pb-1 font-semibold">
            {name}
          </span>
          <span className="grid grid-cols-[auto_auto] items-center gap-x-[0.5em] gap-y-[0.25em]">
            {RATING_KINDS.map((kind) => {
              const value = values[kind]
              const written = getWrittenReviews(rating, kind)
              // The user's own notes or review show without stars; the average needs stars to show at all
              if (!value && (kind === 'average' || !written)) return null
              const count = kind === 'average' ? rating.ratingCount : undefined
              return (
                <Fragment key={kind}>
                  <StarRating inPopup kind={kind} value={value} count={count} written={written} label={t(RATING_LABEL_KEYS[kind])} className="flex" />
                  <span cy-id="ratingPopupDescription" className="text-foreground-muted whitespace-nowrap">
                    {getRatingDescription(t, kind, { value, count, written })}
                    {/* The average's reviews are too many to show here, so it says how many there are */}
                    {kind === 'average' && written?.count !== undefined && <>, {t('LabelReviewWithReviewCount', { count: written.count })}</>}
                  </span>
                </Fragment>
              )
            })}
          </span>
        </>
      }
    >
      {children}
    </TooltipCore>
  )
}

interface RatingMarkProps extends RatedEntity {
  rating: EntityRatings | undefined
  className?: string
}

/**
 * The one rating shown after the name of a book, podcast, author or series: the user's private rating, else their
 * public rating, else the average of the other users. All of its ratings are in a pop-up on hover, and clicking it
 * opens all of its reviews without leaving the page. It shows the same rating and does the same wherever it is used.
 * Renders nothing when there is no rating.
 */
export default function RatingMark({ rating, id, entityType, name, className }: RatingMarkProps) {
  const t = useTypeSafeTranslations()
  const { setBoundModal } = useLibrary()
  const isSelectionMode = useBookshelfSelectionOptional()?.isSelectionMode ?? false
  const mark = getRatingMark(rating)
  if (!rating || !mark) return null

  // The mark is on cards that open on click, so it keeps the click to itself, as the buttons on a card do.
  // While cards are being selected, a click selects the card as it does anywhere else on it.
  const openReviews = (event: React.MouseEvent) => {
    if (isSelectionMode) return
    event.preventDefault()
    event.stopPropagation()
    setBoundModal(<EntityReviewsModal key={`${entityType}-${id}`} entityType={entityType} entityId={id} onClose={() => setBoundModal(null)} />)
  }
  const keepKeysFromCard = (event: React.KeyboardEvent) => {
    if (!isSelectionMode && (event.key === 'Enter' || event.key === ' ')) event.stopPropagation()
  }

  return (
    <RatingTooltip rating={rating} entityType={entityType} name={name} className={className}>
      <button type="button" cy-id="ratingMark" aria-haspopup="dialog" className="cursor-pointer" onClick={openReviews} onKeyDown={keepKeysFromCard}>
        <StarRating short kind={mark.kind} value={mark.value} note={mark.note} label={t(RATING_LABEL_KEYS[mark.kind])} />
      </button>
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
  const entry = related?.find((candidate) => candidate.entityId === id)
  if (!entry) return null
  return <RatingMark rating={entry} id={id} entityType={entry.entityType} name={entry.name} className={className} />
}

interface EntityRatingMarkProps extends Omit<RatedEntity, 'id'> {
  id: string | undefined
  className?: string
}

/** The rating mark of a book, podcast, author or series, shown at the end of its name on a card */
export function EntityRatingMark({ id, entityType, name, className }: EntityRatingMarkProps) {
  const { ratingsById } = useLibraryRatings()

  if (!id) return null
  return <RatingMark rating={ratingsById.get(id)} id={id} entityType={entityType} name={name} className={className} />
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
        <StarRating
          kind={kind}
          value={values[kind]}
          count={kind === 'average' ? rating.ratingCount : undefined}
          written={getWrittenReviews(rating, kind)}
          label={label}
        />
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
      {piece.author && <RatingMark rating={piece.author} id={piece.author.id} entityType="author" name={piece.author.name} className="ms-[0.25em]" />}
    </Fragment>
  ))
}
