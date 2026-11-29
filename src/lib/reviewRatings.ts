import type { LibraryRating } from '@/types/reviews'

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
export function getRatingValues(rating: LibraryRating): Record<RatingMarkKind, number | null> {
  return {
    private: rating.myPrivateRating,
    public: rating.myPublicRating,
    average: rating.averageRating
  }
}

/**
 * The one rating shown for a book, podcast, author or series in a list: the user's private rating, else their public
 * rating, else everyone's average. `kinds` changes which kinds are tried and in what order.
 */
export function getRatingMark(rating: LibraryRating | undefined, kinds: RatingMarkKind[] = RATING_KINDS): RatingMark | null {
  if (!rating) return null
  const values = getRatingValues(rating)
  const kind = kinds.find((candidate) => values[candidate])
  return kind ? { kind, value: values[kind] as number } : null
}

/** The authors named on a card's author line, which the server joins with a comma and a space */
export function splitAuthorLine(authorLine: string): string[] {
  return authorLine.split(', ')
}
