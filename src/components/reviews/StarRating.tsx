'use client'

import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import { useState } from 'react'

const MAX_STARS = 5

interface StarRatingProps {
  /** 1-5, or null for no rating. Averages may be fractional and are shown rounded to the nearest star. */
  value: number | null
  /** Makes the stars editable. Clicking the current rating clears it. */
  onChange?: (value: number | null) => void
  /** Accessible name for the rating, e.g. "Public rating" */
  label: string
  /** Colour class for filled stars */
  colorClass?: string
  className?: string
  disabled?: boolean
}

export default function StarRating({ value, onChange, label, colorClass = 'text-yellow-400', className, disabled }: StarRatingProps) {
  const t = useTypeSafeTranslations()
  const [hoverValue, setHoverValue] = useState<number | null>(null)
  const shownValue = Math.round(hoverValue ?? value ?? 0)

  const stars = Array.from({ length: MAX_STARS }, (_, index) => {
    const starValue = index + 1
    const isFilled = starValue <= shownValue
    return (
      <span key={starValue} className={mergeClasses('material-symbols', isFilled ? `fill ${colorClass}` : 'text-foreground-subdued')} aria-hidden>
        star
      </span>
    )
  })

  if (!onChange) {
    return (
      <span
        role="img"
        aria-label={value ? `${label}: ${t('LabelReviewStarsOutOfFive', { 0: value })}` : `${label}: ${t('LabelReviewNotRated')}`}
        className={mergeClasses('inline-flex items-center', className)}
      >
        {stars}
      </span>
    )
  }

  return (
    <span role="radiogroup" aria-label={label} className={mergeClasses('inline-flex items-center', className)} onMouseLeave={() => setHoverValue(null)}>
      {stars.map((star, index) => {
        const starValue = index + 1
        return (
          <button
            key={starValue}
            type="button"
            role="radio"
            aria-checked={value === starValue}
            aria-label={t('LabelReviewStarsOutOfFive', { 0: starValue })}
            disabled={disabled}
            className="cursor-pointer text-2xl disabled:cursor-not-allowed"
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
