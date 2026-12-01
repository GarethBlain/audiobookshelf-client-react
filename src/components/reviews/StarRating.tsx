'use client'

import { TooltipCore } from '@/components/ui/Tooltip'
import { usePrimaryInputCanHover } from '@/hooks/useMediaQuery'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import type { RatingMarkKind } from '@/lib/reviewRatings'
import { useState } from 'react'

const MAX_STARS = 5

/** The star shape leaves this share of its icon box empty on each side */
const STAR_INSET_PERCENT = 8

/** The icon and colour of each kind of rating, kept in one place so a kind looks the same wherever it is shown */
const KIND_STYLES: Record<RatingMarkKind, { icon: string; colorClass: string }> = {
  average: { icon: 'chat_bubble', colorClass: 'text-rating-average' },
  public: { icon: 'person', colorClass: 'text-rating-public' },
  private: { icon: 'lock', colorClass: 'text-rating-private' }
}

/**
 * Size and place each icon in the short form so it looks as big as the others and sits level with the number, judged by
 * eye rather than by the icon's box. Each size is halfway between one size for all and the size that gives every shape
 * the same outline area (the area inside a band stretched round it), and each shape's centre of mass is set level with
 * the centre of the digits. Worked out from the glyphs of Material Symbols Rounded and Source Sans Pro.
 */
const SHORT_ICON_CLASSES: Record<RatingMarkKind, string> = {
  average: 'me-[0.07em] text-[0.936em] align-[-0.213em]!',
  public: 'me-[0.07em] text-[1.091em] align-[-0.148em]!',
  private: 'me-[0.07em] text-[0.977em] align-[-0.144em]!'
}

/** The star after the number in the short form, sized and placed the same way as the icons */
const SHORT_STAR_CLASSES = 'ms-[0.07em] text-[1.07em] align-[-0.181em]!'

/**
 * The speech bubble that holds how many ratings an average is made of, in front of its stars. The number inside takes the
 * page colour, like the empty part of a star.
 */
function AverageBubble({ count, className }: { count: number; className?: string }) {
  const t = useTypeSafeTranslations()

  return (
    <span
      cy-id="averageBubble"
      role="img"
      aria-label={t('LabelReviewRatingCount', { count })}
      className={mergeClasses(
        'bg-rating-average text-bg relative inline-flex h-[0.92em] min-w-[1em] shrink-0 items-center justify-center rounded-[0.25em] rounded-es-none px-[0.2em] leading-none font-bold',
        // The tail hangs below the box and takes no room, so the box lines up with the other icons
        "after:border-t-rating-average after:absolute after:start-0 after:top-[calc(100%-1px)] after:border-e-[0.3em] after:border-t-[0.25em] after:border-e-transparent after:content-['']",
        className
      )}
    >
      <span className="text-[0.625em]">{count}</span>
    </span>
  )
}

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

/** Whose rating this is, in words, as pop-ups say it. An average needs to know how many ratings it is made of. */
export function getRatingDescription(t: Translate, kind: RatingMarkKind, count?: number): string | null {
  if (kind === 'private') return t('LabelReviewYourPrivateRating')
  if (kind === 'public') return t('LabelReviewYourPublicRating')
  return count === undefined ? null : t('LabelReviewAverageOfRatings', { count })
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
  /** How many ratings an average is made of, shown in a bubble in front of the stars */
  count?: number
  /** Set where the stars are inside a pop-up. Everywhere else a row of stars has a pop-up that says in words whose rating it is. */
  inPopup?: boolean
  className?: string
  disabled?: boolean
}

/**
 * Every rating in the app is drawn by this component: five stars, the short icon-and-number form used in lists,
 * or clickable stars for setting a rating.
 */
export default function StarRating({ value, kind, label, onChange, short, hideIcon, count, inPopup, className, disabled }: StarRatingProps) {
  const t = useTypeSafeTranslations()
  const primaryInputCanHover = usePrimaryInputCanHover()
  const [hoverValue, setHoverValue] = useState<number | null>(null)
  const { colorClass } = KIND_STYLES[kind]
  const ariaLabel = value ? `${label}: ${t('LabelReviewStarsOutOfFive', { 0: value })}` : `${label}: ${t('LabelReviewNotRated')}`

  if (short) {
    if (!value) return null
    return (
      // Kept inline so the number sits on the same baseline as the name it follows
      <span role="img" aria-label={ariaLabel} className={mergeClasses('font-semibold whitespace-nowrap', colorClass, className)}>
        <RatingKindIcon kind={kind} className={SHORT_ICON_CLASSES[kind]} />
        {value}
        <span className={mergeClasses('material-symbols fill', SHORT_STAR_CLASSES)} aria-hidden>
          star
        </span>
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
        {/* An average shows the bubble with its count in front of its stars instead of its icon */}
        {kind !== 'average' && !hideIcon && <RatingKindIcon kind={kind} className="text-[1.2em]" />}
        {count !== undefined && !hideIcon && <AverageBubble count={count} className="text-[1.2em]" />}
        <span role="img" aria-label={ariaLabel} className="inline-flex items-center px-[0.1em]">
          {stars}
        </span>
      </span>
    )

    const description = getRatingDescription(t, kind, count)
    if (inPopup || !value || !description) return rating
    return (
      <TooltipCore lazy inline position="bottom" openOnClick={!primaryInputCanHover} text={description}>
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
