import type { EntityRatings } from '@/types/reviews'

export type RatingMarkKind = 'private' | 'public' | 'average'

export interface RatingMark {
  kind: RatingMarkKind
  value: number
}

/** The kinds of rating in the order they are always shown */
export const RATING_KINDS: RatingMarkKind[] = ['private', 'public', 'average']

/** What each kind of rating is sorted and filtered by, the same for books, podcasts, series and authors */
export const RATING_KEYS: Record<RatingMarkKind, string> = {
  private: 'privateRating',
  public: 'publicRating',
  average: 'averageRating'
}

export const RATING_LABEL_KEYS = {
  private: 'LabelReviewPrivateRating',
  public: 'LabelReviewPublicRating',
  average: 'LabelReviewAverageRating'
} as const satisfies Record<RatingMarkKind, string>

/** The kind of rating a sort key or filter group stands for, or null when it is not a rating */
export function getRatingKindOfKey(key: string | undefined): RatingMarkKind | null {
  return RATING_KINDS.find((kind) => RATING_KEYS[kind] === key) ?? null
}

/** The rating of each kind, or null where there is none */
export function getRatingValues(rating: EntityRatings): Record<RatingMarkKind, number | null> {
  return {
    private: rating.myPrivateRating,
    public: rating.myPublicRating,
    average: rating.averageRating
  }
}

/**
 * The one rating shown for a book, podcast, author or series in a list: the user's private rating, else their public
 * rating, else the average of the other users.
 */
export function getRatingMark(rating: EntityRatings | undefined): RatingMark | null {
  if (!rating) return null
  const values = getRatingValues(rating)
  const kind = RATING_KINDS.find((candidate) => values[candidate])
  return kind ? { kind, value: values[kind] as number } : null
}

/** The authors named on a card's author line, which the server joins with a comma and a space */
export function splitAuthorLine(authorLine: string): string[] {
  return authorLine.split(', ')
}

/** The words of a name in a fixed order, so a name and its "Last, First" form compare as equal */
function getSortedWords(name: string): string {
  return name
    .split(/[\s,]+/)
    .filter(Boolean)
    .sort()
    .join(' ')
}

/**
 * The authors on a card's author line when it shows them as "Last, First" names. The comma inside a name looks the
 * same as the comma between two authors, so the line is cut by matching it against the same authors' usual names,
 * which come in the same order: each author takes parts of the line until they hold the words of that author's name.
 * Returns null when the line and the names do not match up, so that no author is given another author's rating.
 */
export function splitLastFirstAuthorLine(lastFirstLine: string, names: string[]): string[] | null {
  const parts = lastFirstLine.split(', ')
  const authors: string[] = []
  let nextPart = 0

  for (const name of names) {
    const words = getSortedWords(name)
    let author = ''
    while (getSortedWords(author) !== words) {
      // Out of parts, or already as long as the name without being it
      if (nextPart >= parts.length || getSortedWords(author).length >= words.length) return null
      author = author ? `${author}, ${parts[nextPart]}` : parts[nextPart]
      nextPart++
    }
    authors.push(author)
  }

  return nextPart === parts.length ? authors : null
}
