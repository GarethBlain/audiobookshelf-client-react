import type { DropdownItem } from '@/components/ui/Dropdown'
import type { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { filterDecode, filterEncode } from '@/lib/filterUtils'
import { getRatingKindOfKey, RATING_KEYS, RATING_KINDS, RATING_LABEL_KEYS, type RatingMarkKind } from '@/lib/reviewRatings'
import { RatingKindIcon } from './StarRating'

type Translate = ReturnType<typeof useTypeSafeTranslations>

/**
 * A number of stars is that many exactly, with "+" that many and up, with "-" that many and under.
 * The user's own ratings are whole stars, so they get every exact number and the most useful ranges.
 */
const OWN_STARS = [
  ['5', '4', '3', '2', '1'],
  ['4+', '3+', '2-']
]
/** An average is rarely a whole number, so it only gets ranges */
const AVERAGE_STARS = [['4+', '3+', '2+']]

const NOT_RATED = 'none'
const FINISHED_NOT_RATED = 'finished-none'

/** A filter value that names stars: "4" is exactly four, "4+" four and up, "2-" two and under */
const STARS_VALUE = /^([1-5])([+-]?)$/

function getFilterValueText(value: string, t: Translate): string | null {
  if (value === NOT_RATED) return t('LabelReviewNotRated')
  if (value === FINISHED_NOT_RATED) return t('LabelReviewFinishedNotRated')

  const [, stars, range] = STARS_VALUE.exec(value) ?? []
  if (!stars) return null

  const count = Number(stars)
  if (range === '+') return t('LabelReviewStarsAndUp', { count })
  if (range === '-') return t('LabelReviewStarsAndUnder', { count })
  return t('LabelReviewStars', { count })
}

function getMenuItem(kind: RatingMarkKind, t: Translate): DropdownItem {
  return {
    text: t(RATING_LABEL_KEYS[kind]),
    value: RATING_KEYS[kind],
    // After the name, like the rating marks on the cards, so the name lines up with the rest of the menu
    textIcon: (
      <span className="flex">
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
    // Each list is a group of rows, with a line between one group and the next
    const groups = kind === 'average' ? [...AVERAGE_STARS, [NOT_RATED]] : [...OWN_STARS, [NOT_RATED, ...(withFinished ? [FINISHED_NOT_RATED] : [])]]
    return {
      ...getMenuItem(kind, t),
      subitems: groups.flatMap((values, groupIndex) =>
        values.map((value, index) => ({
          text: getFilterValueText(value, t) ?? value,
          value: `${RATING_KEYS[kind]}.${filterEncode(value)}`,
          startsGroup: groupIndex > 0 && index === 0
        }))
      )
    }
  })
}

/** What the filter menu shows for a rating filter that is in use, or null when the filter is not a rating filter */
export function getRatingFilterText(filterBy: string, t: Translate): string | null {
  const [key, ...rest] = filterBy.split('.')
  const kind = getRatingKindOfKey(key)
  if (!kind) return null

  try {
    const valueText = getFilterValueText(filterDecode(rest.join('.')), t)
    return valueText ? t('LabelReviewFilterWithValue', { 0: t(RATING_LABEL_KEYS[kind]), 1: valueText }) : null
  } catch {
    return null
  }
}

/**
 * The kinds of rating a list is sorted or filtered by, which its cards show on lines of their own.
 * A filter for what is not rated has no rating to show.
 */
export function getListRatingKinds(sortBy: string | undefined, filterBy: string | undefined): RatingMarkKind[] {
  const sortKind = getRatingKindOfKey(sortBy)
  const [key, ...rest] = (filterBy ?? '').split('.')
  let filterKind = getRatingKindOfKey(key)
  try {
    if (filterKind && !STARS_VALUE.test(filterDecode(rest.join('.')))) filterKind = null
  } catch {
    filterKind = null
  }
  return RATING_KINDS.filter((kind) => kind === sortKind || kind === filterKind)
}
