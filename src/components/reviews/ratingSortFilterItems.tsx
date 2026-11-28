import type { DropdownItem } from '@/components/ui/Dropdown'
import type { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { filterDecode, filterEncode } from '@/lib/filterUtils'
import { getRatingKindOfKey, RATING_KEYS, RATING_KINDS, RATING_LABEL_KEYS, type RatingMarkKind } from '@/lib/reviewRatings'
import { RatingKindIcon } from './StarRating'

type Translate = ReturnType<typeof useTypeSafeTranslations>

/** The user's own ratings are filtered by an exact number of stars */
const OWN_STARS = [5, 4, 3, 2, 1]
/** The average is filtered by a number of stars and up */
const AVERAGE_STARS = [4, 3, 2]

const NOT_RATED = 'none'
const FINISHED_NOT_RATED = 'finished-none'

function getFilterValueText(kind: RatingMarkKind, value: string, t: Translate): string | null {
  if (value === NOT_RATED) return t('LabelReviewNotRated')
  if (value === FINISHED_NOT_RATED) return t('LabelReviewFinishedNotRated')

  const count = Number(value)
  if (!Number.isInteger(count) || count < 1 || count > 5) return null
  return kind === 'average' ? t('LabelReviewStarsAndUp', { count }) : t('LabelReviewStars', { count })
}

function getMenuItem(kind: RatingMarkKind, t: Translate): DropdownItem {
  return {
    text: t(RATING_LABEL_KEYS[kind]),
    value: RATING_KEYS[kind],
    // The same width for every kind, so the names line up in the menu
    leftIcon: (
      <span className="flex w-5 justify-center">
        <RatingKindIcon kind={kind} className="flex text-base" />
      </span>
    )
  }
}

/** One entry per kind of rating for a list's sort menu, the same for books, podcasts, series and authors */
export function getRatingSortItems(t: Translate): DropdownItem[] {
  return RATING_KINDS.map((kind) => getMenuItem(kind, t))
}

/**
 * One group per kind of rating for a list's filter menu.
 *
 * @param withFinished adds finished without that rating, which only books can be
 */
export function getRatingFilterItems(t: Translate, withFinished: boolean): DropdownItem[] {
  return RATING_KINDS.map((kind) => {
    const values = kind === 'average' ? [...AVERAGE_STARS, NOT_RATED] : [...OWN_STARS, NOT_RATED, ...(withFinished ? [FINISHED_NOT_RATED] : [])]
    return {
      ...getMenuItem(kind, t),
      subitems: values.map((value) => ({
        text: getFilterValueText(kind, String(value), t) ?? String(value),
        value: `${RATING_KEYS[kind]}.${filterEncode(String(value))}`
      }))
    }
  })
}

/** What the filter menu shows for a rating filter that is in use, or null when the filter is not a rating filter */
export function getRatingFilterText(filterBy: string, t: Translate): string | null {
  const [key, ...rest] = filterBy.split('.')
  const kind = getRatingKindOfKey(key)
  if (!kind) return null

  try {
    const valueText = getFilterValueText(kind, filterDecode(rest.join('.')), t)
    return valueText ? t('LabelReviewFilterWithValue', { 0: t(RATING_LABEL_KEYS[kind]), 1: valueText }) : null
  } catch {
    return null
  }
}
