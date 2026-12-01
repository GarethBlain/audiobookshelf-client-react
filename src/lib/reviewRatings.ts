import type { EntityRatings, ReviewEntityType } from '@/types/reviews'

export type RatingMarkKind = 'private' | 'public' | 'average'

export interface RatingMark {
  kind: RatingMarkKind
  /** The stars shown, or null when the user only wrote notes or a review */
  value: number | null
  /** A higher kind than the stars shown that has words with it but no stars, shown as a bubble after the mark */
  note: RatingMarkKind | null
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

/** The word for each type of thing that can be rated, as the heading of its rating pop-up shows it */
export const ENTITY_TYPE_LABEL_KEYS = {
  book: 'LabelBook',
  podcast: 'LabelPodcast',
  author: 'LabelAuthor',
  series: 'LabelSeries'
} as const satisfies Record<ReviewEntityType, string>

/** That a rating has words with it, and on an average how many of the other users wrote a review */
export interface WrittenReviews {
  count?: number
  /** The user's own review, where it has been loaded, shown in full when the rating is pointed at */
  text?: string | null
}

/**
 * Whether a rating has words with it: the user's own private notes or public review, or on the average how many of
 * the other users wrote a review. Null when it has none.
 */
export function getWrittenReviews(rating: EntityRatings, kind: RatingMarkKind): WrittenReviews | null {
  if (kind === 'private') return rating.myHasPrivateNotes ? {} : null
  if (kind === 'public') return rating.myHasPublicReview ? {} : null
  return rating.reviewCount > 0 ? { count: rating.reviewCount } : null
}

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
 * rating, else the average of the other users. When a kind above the one shown has the user's notes or review but no
 * stars, the mark also carries that kind, the private one first, so the list says they wrote something. Notes of the
 * kind shown or below are not mentioned. With no stars at all, the mark is the user's notes or review on its own.
 */
export function getRatingMark(rating: EntityRatings | undefined): RatingMark | null {
  if (!rating) return null
  const values = getRatingValues(rating)
  const hasText: Record<RatingMarkKind, boolean> = { private: rating.myHasPrivateNotes, public: rating.myHasPublicReview, average: false }

  const kind = RATING_KINDS.find((candidate) => values[candidate])
  if (kind) {
    const higherKinds = RATING_KINDS.slice(0, RATING_KINDS.indexOf(kind))
    return { kind, value: values[kind], note: higherKinds.find((candidate) => hasText[candidate]) ?? null }
  }

  const textKind = RATING_KINDS.find((candidate) => hasText[candidate])
  return textKind ? { kind: textKind, value: null, note: textKind } : null
}

/** A name can hold this many parts with a comma between them, as "Last, First" does */
const MAX_NAME_PARTS = 4

/**
 * Cuts a card's author line into pieces and finds the authors in it that have a rating. `ratedAuthors` is keyed by
 * an author's name as the line writes it. Authors are separated by a comma and a space, and so are the parts of
 * some names ("Last, First"), so each position takes the longest run of parts that is a rated author. Anything
 * else stays a piece of plain text, and joining the pieces with a comma and a space gives the line back.
 */
export function findRatedAuthors<T>(authorLine: string, ratedAuthors: Map<string, T>): { text: string; author?: T }[] {
  const parts = authorLine.split(', ')
  const pieces: { text: string; author?: T }[] = []

  for (let index = 0; index < parts.length;) {
    let length = Math.min(MAX_NAME_PARTS, parts.length - index)
    while (length > 1 && !ratedAuthors.has(parts.slice(index, index + length).join(', '))) length--

    const text = parts.slice(index, index + length).join(', ')
    pieces.push({ text, author: ratedAuthors.get(text) })
    index += length
  }

  return pieces
}
