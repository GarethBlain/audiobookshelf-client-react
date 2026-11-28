import type { LibraryRating } from '@/types/reviews'

export type RatingMarkKind = 'private' | 'public' | 'average'

export interface RatingMark {
  kind: RatingMarkKind
  value: number
}

/** The one rating shown for a book, podcast or author in a list: the user's private rating, else their public rating, else everyone's average */
export function getRatingMark(rating: LibraryRating | undefined): RatingMark | null {
  if (!rating) return null
  if (rating.myPrivateRating) return { kind: 'private', value: rating.myPrivateRating }
  if (rating.myPublicRating) return { kind: 'public', value: rating.myPublicRating }
  if (rating.averageRating) return { kind: 'average', value: rating.averageRating }
  return null
}

/** The authors named on a card's author line, which the server joins with a comma and a space */
export function splitAuthorLine(authorLine: string): string[] {
  return authorLine.split(', ')
}
