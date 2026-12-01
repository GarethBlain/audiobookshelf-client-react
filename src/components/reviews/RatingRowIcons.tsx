'use client'

import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { mergeClasses } from '@/lib/merge-classes'
import type { RatingMarkKind } from '@/lib/reviewRatings'

/**
 * Each icon in front of a row of stars sits in a square of the same size, so the stars after it line up on every row.
 * Inside it the icon is sized and placed by eye rather than by its box: each size is halfway between one size for all
 * and the size that gives every shape the same outline area, and each shape's centre of mass is set level with the
 * middle of the row. Worked out from the glyphs of Material Symbols Rounded, the same way as the short marks on cards.
 * The three people are a quarter bigger than that rule gives, by eye: the shape is wide and short, so at the size the
 * rule gives it looked small next to the others.
 */
const ROW_ICONS: Record<RatingMarkKind, { icon: string; colorClass: string; size: string; shift: string }> = {
  private: { icon: 'lock', colorClass: 'text-rating-private', size: '1.075em', shift: '-0.028em' },
  public: { icon: 'person', colorClass: 'text-rating-public', size: '1.2em', shift: '-0.059em' },
  average: { icon: 'groups', colorClass: 'text-rating-average', size: '1.431em', shift: '-0.041em' }
}

/** Colour of each kind of rating, as the fill of its comment bubble */
const BUBBLE_COLORS: Record<RatingMarkKind, { fill: string; text: string }> = {
  private: { fill: 'bg-rating-private', text: 'text-rating-private' },
  public: { fill: 'bg-rating-public', text: 'text-rating-public' },
  average: { fill: 'bg-rating-average', text: 'text-rating-average' }
}

/**
 * The icon in front of a row of stars, the same on pages, on cards and in the rating pop-up. The average's icon, three
 * people, carries how many ratings it is made of in a small badge laid over its top-right corner. The badge takes no room, so nothing moves,
 * and its left edge stays put while a longer number grows to the right.
 */
export function RatingRowIcon({ kind, count }: { kind: RatingMarkKind; count?: number }) {
  const t = useTypeSafeTranslations()
  const { icon, colorClass, size, shift } = ROW_ICONS[kind]
  // The count is said aloud as "12 ratings"; the icon on its own says nothing the stars' label does not
  const countLabel = kind === 'average' && count !== undefined ? t('LabelReviewRatingCount', { count }) : undefined

  return (
    <span
      className="relative inline-flex size-[1.2em] shrink-0 items-center justify-center"
      role={countLabel ? 'img' : undefined}
      aria-label={countLabel}
      aria-hidden={!countLabel}
    >
      <span className={mergeClasses('material-symbols fill leading-none', colorClass)} style={{ fontSize: size, transform: `translateY(${shift})` }}>
        {icon}
      </span>
      {kind === 'average' && count !== undefined && (
        <span
          aria-hidden
          cy-id="ratingCountBadge"
          className="bg-rating-average text-bg ring-primary absolute start-[1.19em] -top-[0.3em] z-10 rounded-full px-[0.3em] text-[0.6em] leading-[1.35em] font-bold whitespace-nowrap ring-[length:0.12em]"
        >
          {count}
        </span>
      )}
    </span>
  )
}

/** The tail of the comment bubble, drawn in units of the bubble's height (100 = its height) */
const BUBBLE_TAIL_PATH = 'M29.97 -3 L29.97 21 C29.97 24.8 34.6 25.4 39 22.6 L63.9 0 L63.9 -3 Z'

/**
 * The two sizes of the bubble: after a row of stars, and after the short mark on cards, scaled down to the short
 * mark's icons and set level with its number
 */
const BUBBLE_SIZES = {
  row: {
    outer: 'inline-flex h-[1.2em] shrink-0 items-center',
    box: 'h-[0.7em] min-w-[0.92em] -translate-y-[0.06em] rounded-[0.17em] px-[0.22em]',
    tail: 'h-[0.196em] w-[0.448em]'
  },
  mark: {
    outer: 'ms-[0.12em] inline-block align-[0.015em]',
    box: 'h-[0.61em] min-w-[0.8em] rounded-[0.15em] px-[0.19em]',
    tail: 'h-[0.171em] w-[0.39em]'
  }
}

/** The words for a bubble, as read out by a screen reader and shown in pop-ups */
export function useCommentBubbleLabel() {
  const t = useTypeSafeTranslations()
  return (kind: RatingMarkKind, count?: number) =>
    count !== undefined
      ? t('LabelReviewReviewCount', { count })
      : kind === 'private'
        ? t('LabelReviewYouWrotePrivateReview')
        : t('LabelReviewYouWrotePublicReview')
}

/**
 * The speech bubble that says a rating has words with it, the same on pages, on cards and in the rating pop-up: on
 * the average, how many of the other users wrote a review; on the user's own ratings, empty, to say they wrote a
 * review or notes. Its shape follows the iOS speech bubble: a rounded box 1.31 times as wide as it is tall, with the
 * tail dropping from under its left side. The box grows to the right to fit a longer number.
 */
export function CommentBubble({ kind, count, size = 'row' }: { kind: RatingMarkKind; count?: number; size?: keyof typeof BUBBLE_SIZES }) {
  const getLabel = useCommentBubbleLabel()
  const { fill, text } = BUBBLE_COLORS[kind]
  const sizes = BUBBLE_SIZES[size]

  return (
    <span cy-id="commentBubble" role="img" aria-label={getLabel(kind, count)} className={sizes.outer}>
      <span className={mergeClasses('text-bg relative inline-flex shrink-0 items-center justify-center leading-none font-bold', sizes.box, fill)}>
        <svg viewBox="0 -3 64 28" className={mergeClasses('absolute start-0 top-[calc(100%-0.02em)] fill-current', sizes.tail, text)} aria-hidden>
          <path d={BUBBLE_TAIL_PATH} />
        </svg>
        {count !== undefined && <span className="relative text-[0.6em]">{count}</span>}
      </span>
    </span>
  )
}
