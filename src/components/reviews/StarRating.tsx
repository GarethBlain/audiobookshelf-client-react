'use client'

import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import type { RatingMarkKind } from '@/lib/reviewRatings'
import { useState } from 'react'

const MAX_STARS = 5

/** The star shape leaves this share of its icon box empty on each side */
const STAR_INSET_PERCENT = 8

/** The icon and colour of each kind of rating, kept in one place so a kind looks the same wherever it is shown */
const KIND_STYLES: Record<RatingMarkKind, { icon: string | null; colorClass: string }> = {
  average: { icon: null, colorClass: 'text-rating-average' },
  public: { icon: 'person', colorClass: 'text-rating-public' },
  private: { icon: 'lock', colorClass: 'text-rating-private' }
}

/** The icon that stands for a kind of rating. The average has no icon of its own, so a star stands for it. */
export function RatingKindIcon({ kind, className }: { kind: RatingMarkKind; className?: string }) {
  const { icon, colorClass } = KIND_STYLES[kind]
  return (
    <span className={mergeClasses('material-symbols fill text-[1em]', colorClass, className)} aria-hidden>
      {icon ?? 'star'}
    </span>
  )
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
  /** Shows the icon and the number instead of five stars */
  short?: boolean
  /** Short form only: the number then a star, as shown in front of an author's name */
  numberFirst?: boolean
  /** Leaves out the icon in front of the stars, for when a heading next to them already shows it */
  hideIcon?: boolean
  /** How many ratings an average is made of, shown after the stars */
  count?: number
  className?: string
  disabled?: boolean
}

/**
 * Every rating in the app is drawn by this component: five stars, the short icon-and-number form used in lists,
 * or clickable stars for setting a rating.
 */
export default function StarRating({ value, kind, label, onChange, short, numberFirst, hideIcon, count, className, disabled }: StarRatingProps) {
  const t = useTypeSafeTranslations()
  const [hoverValue, setHoverValue] = useState<number | null>(null)
  const { icon, colorClass } = KIND_STYLES[kind]
  const ariaLabel = value ? `${label}: ${t('LabelReviewStarsOutOfFive', { 0: value })}` : `${label}: ${t('LabelReviewNotRated')}`

  if (short) {
    if (!value) return null
    return (
      <span role="img" aria-label={ariaLabel} className={mergeClasses('inline-flex items-center font-semibold', colorClass, className)}>
        {!numberFirst && <RatingKindIcon kind={kind} />}
        {value}
        {numberFirst && (
          <span className="material-symbols fill text-[1em]" aria-hidden>
            star
          </span>
        )}
      </span>
    )
  }

  const shownValue = hoverValue ?? value ?? 0
  const stars = Array.from({ length: MAX_STARS }, (_, index) => {
    const fill = Math.round(Math.min(1, Math.max(0, shownValue - index)) * 100) / 100
    return <Star key={index} fill={fill} colorClass={colorClass} />
  })

  if (!onChange) {
    return (
      <span className={mergeClasses('inline-flex items-center gap-[0.25em]', className)}>
        {icon && !hideIcon && <RatingKindIcon kind={kind} className="text-[1.2em]" />}
        <span role="img" aria-label={ariaLabel} className="inline-flex items-center px-[0.1em]">
          {stars}
        </span>
        {count !== undefined && <span className="text-foreground-muted">{t('LabelReviewRatingCount', { count })}</span>}
      </span>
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
