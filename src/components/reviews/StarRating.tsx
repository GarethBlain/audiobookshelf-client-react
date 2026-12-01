'use client'

import { TooltipCore } from '@/components/ui/Tooltip'
import { usePrimaryInputCanHover } from '@/hooks/useMediaQuery'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import type { RatingMarkKind, WrittenReviews } from '@/lib/reviewRatings'
import { useState } from 'react'
import { CommentBubble, RatingRowIcon, useCommentBubbleLabel } from './RatingRowIcons'

const MAX_STARS = 5

/** A review in a rating's pop-up wraps at about this width, a comfortable line to read */
const REVIEW_TOOLTIP_MAX_WIDTH = 320

/** The star shape leaves this share of its icon box empty on each side */
const STAR_INSET_PERCENT = 8

/** The icon and colour of each kind of rating, kept in one place so a kind looks the same wherever it is shown */
const KIND_STYLES: Record<RatingMarkKind, { icon: string; colorClass: string }> = {
  average: { icon: 'groups', colorClass: 'text-rating-average' },
  public: { icon: 'person', colorClass: 'text-rating-public' },
  private: { icon: 'lock', colorClass: 'text-rating-private' }
}

/**
 * Size and place each icon in the short form so it looks as big as the others and sits level with the number, judged by
 * eye rather than by the icon's box. Each size is halfway between one size for all and the size that gives every shape
 * the same outline area (the area inside a band stretched round it), and each shape's centre of mass is set level with
 * the centre of the digits. Worked out from the glyphs of Material Symbols Rounded and Source Sans Pro. The three people
 * of the average are a quarter bigger than the rule gives, by eye, as the shape is wide and short.
 */
const SHORT_ICON_CLASSES: Record<RatingMarkKind, string> = {
  average: 'me-[0.07em] text-[1.301em] align-[-0.213em]!',
  public: 'me-[0.07em] text-[1.091em] align-[-0.148em]!',
  private: 'me-[0.07em] text-[0.977em] align-[-0.144em]!'
}

/** The star after the number in the short form, sized and placed the same way as the icons */
const SHORT_STAR_CLASSES = 'ms-[0.07em] text-[1.07em] align-[-0.181em]!'

/** The icon that stands for a kind of rating */
export function RatingKindIcon({ kind, className }: { kind: RatingMarkKind; className?: string }) {
  const { icon, colorClass } = KIND_STYLES[kind]

  return (
    <span className={mergeClasses('material-symbols fill text-[1em]', colorClass, className)} aria-hidden>
      {icon}
    </span>
  )
}

type Translate = ReturnType<typeof useTypeSafeTranslations>

/**
 * Whose rating or review this is, in words, as pop-ups say it: "Your private rating", "Your private review" or "Your
 * private rating and review", by what the user gave. An average needs to know how many ratings it is made of.
 */
export function getRatingDescription(
  t: Translate,
  kind: RatingMarkKind,
  { value, count, written }: { value: number | null; count?: number; written?: WrittenReviews | null }
): string | null {
  if (kind === 'average') return count === undefined || !value ? null : t('LabelReviewAverageOfRatings', { count })
  const isPrivate = kind === 'private'
  if (value && written) return isPrivate ? t('LabelReviewYourPrivateRatingAndReview') : t('LabelReviewYourPublicRatingAndReview')
  if (value) return isPrivate ? t('LabelReviewYourPrivateRating') : t('LabelReviewYourPublicRating')
  if (written) return isPrivate ? t('LabelReviewYourPrivateReview') : t('LabelReviewYourPublicReview')
  return null
}

/** One star, filled from the start by `fill` (0 to 1). The empty part takes the page colour, edged in the star's colour. */
function Star({ fill, colorClass }: { fill: number; colorClass: string }) {
  const filledWidth = fill < 1 ? STAR_INSET_PERCENT + fill * (100 - 2 * STAR_INSET_PERCENT) : 100

  return (
    <span cy-id="star" data-fill={fill} className="relative -mx-[0.08em] inline-block size-[1em] text-[1.3em] leading-none" aria-hidden>
      {fill < 1 && (
        <>
          <span className="material-symbols fill text-bg absolute start-0 top-0 text-[1em]">star</span>
          <span className={`material-symbols absolute start-0 top-0 text-[1em] ${colorClass}`}>star</span>
        </>
      )}
      {fill > 0 && (
        <span className="absolute inset-y-0 start-0 overflow-hidden" style={{ width: `${filledWidth}%` }}>
          <span className={`material-symbols fill absolute start-0 top-0 text-[1em] ${colorClass}`}>star</span>
        </span>
      )}
    </span>
  )
}

interface StarRatingProps {
  /** 1-5, or null for no rating. Averages may be fractional and fill part of a star. */
  value: number | null
  /** Whose rating this is, which sets its icon and colour */
  kind: RatingMarkKind
  /** Accessible name for the rating, e.g. "Public rating" */
  label: string
  /** Makes the stars editable. Clicking the current rating clears it. */
  onChange?: (value: number | null) => void
  /** Shows the icon, the number and one star instead of five stars */
  short?: boolean
  /** Leaves out the icon in front of the stars, for when a heading next to them already shows it */
  hideIcon?: boolean
  /** How many ratings an average is made of, shown on the three-people icon in front of the stars */
  count?: number
  /** Set when the rating has words with it, shown as a speech bubble after the stars, or on its own without stars */
  written?: WrittenReviews | null
  /** In the short form, a higher kind that has the user's words but no stars, shown as a bubble after the mark */
  note?: RatingMarkKind | null
  /** Set where the stars are inside a pop-up. Everywhere else a row of stars has a pop-up that says in words whose rating it is. */
  inPopup?: boolean
  className?: string
  disabled?: boolean
}

/**
 * Every rating in the app is drawn by this component: five stars, the short icon-and-number form used in lists,
 * or clickable stars for setting a rating.
 */
export default function StarRating({ value, kind, label, onChange, short, hideIcon, count, written, note, inPopup, className, disabled }: StarRatingProps) {
  const t = useTypeSafeTranslations()
  const getBubbleLabel = useCommentBubbleLabel()
  const primaryInputCanHover = usePrimaryInputCanHover()
  const [hoverValue, setHoverValue] = useState<number | null>(null)
  const { colorClass } = KIND_STYLES[kind]
  const ariaLabel = value ? `${label}: ${t('LabelReviewStarsOutOfFive', { 0: value })}` : `${label}: ${t('LabelReviewNotRated')}`

  if (short) {
    if (!value && !note) return null
    const shortLabel = [value ? ariaLabel : null, note ? getBubbleLabel(note) : null].filter(Boolean).join(', ')
    return (
      // Kept inline so the number sits on the same baseline as the name it follows
      <span role="img" aria-label={shortLabel} className={mergeClasses('font-semibold whitespace-nowrap', colorClass, className)}>
        <RatingKindIcon kind={kind} className={SHORT_ICON_CLASSES[kind]} />
        {value && (
          <>
            {value}
            <span className={mergeClasses('material-symbols fill', SHORT_STAR_CLASSES)} aria-hidden>
              star
            </span>
          </>
        )}
        {note && <CommentBubble kind={note} size="mark" />}
      </span>
    )
  }

  const shownValue = hoverValue ?? value ?? 0
  const stars = Array.from({ length: MAX_STARS }, (_, index) => {
    const fill = Math.round(Math.min(1, Math.max(0, shownValue - index)) * 100) / 100
    return <Star key={index} fill={fill} colorClass={colorClass} />
  })

  if (!onChange) {
    const rating = (
      <span className={mergeClasses('inline-flex items-center gap-[0.25em]', className)}>
        {/* Another user's single rating is drawn as an average but has no icon, as it is not the average of several */}
        {!hideIcon && (kind !== 'average' || count !== undefined) && <RatingRowIcon kind={kind} count={count} />}
        {/* A rating with words but no stars shows only its icon and bubble */}
        {(value || !written) && (
          <span role="img" aria-label={ariaLabel} className="inline-flex items-center px-[0.1em]">
            {stars}
          </span>
        )}
        {written && <CommentBubble kind={kind} count={written.count} />}
      </span>
    )

    // A row of the user's own words without stars says so, like a row of stars says whose rating it is
    // A row of the user's own review without stars says so, like a row of stars says whose rating it is
    const description = getRatingDescription(t, kind, { value, count, written })
    if (inPopup || !description) return rating

    // Under it, the review itself in full, with its line breaks kept, or on the average how many reviews there are.
    // Where the review has not been loaded, as on cards, the heading already says there is one.
    const detail = !written ? null : written.count !== undefined ? t('LabelReviewWithReviewCount', { count: written.count }) : written.text
    return (
      <TooltipCore
        lazy
        inline
        position="bottom"
        openOnClick={!primaryInputCanHover}
        maxWidth={REVIEW_TOOLTIP_MAX_WIDTH}
        tooltipClassName={detail ? 'text-start' : undefined}
        text={
          detail ? (
            <>
              <span className="block font-semibold">{description}</span>
              <span cy-id="ratingReviewText" className="block whitespace-pre-line">
                {detail}
              </span>
            </>
          ) : (
            description
          )
        }
      >
        {rating}
      </TooltipCore>
    )
  }

  return (
    <span role="group" aria-label={label} className={mergeClasses('inline-flex items-center px-[0.1em]', className)} onMouseLeave={() => setHoverValue(null)}>
      {stars.map((star, index) => {
        const starValue = index + 1
        return (
          <button
            key={starValue}
            type="button"
            aria-pressed={value === starValue}
            aria-label={t('LabelReviewStarsOutOfFive', { 0: starValue })}
            disabled={disabled}
            className="inline-flex cursor-pointer text-2xl disabled:cursor-not-allowed"
            onMouseEnter={() => setHoverValue(starValue)}
            onFocus={() => setHoverValue(starValue)}
            onBlur={() => setHoverValue(null)}
            onClick={() => onChange(value === starValue ? null : starValue)}
          >
            {star}
          </button>
        )
      })}
    </span>
  )
}
