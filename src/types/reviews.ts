// Ratings & reviews of books, podcasts, authors and series

export type ReviewEntityType = 'book' | 'podcast' | 'author' | 'series'

/** The current user's own review: public part (visible to other users) and private part (only the owner) */
export interface OwnReview {
  id: string
  entityType: ReviewEntityType
  entityId: string
  publicRating: number | null
  publicReview: string | null
  privateRating: number | null
  privateNotes: string | null
  createdAt: number
  updatedAt: number
}

/** Public part of another user's review */
export interface PublicReview {
  id: string
  username: string | null
  rating: number | null
  review: string | null
  updatedAt: number
}

/** Ratings of an author or series related to the entity being viewed */
export interface RelatedReviewSummary {
  entityType: ReviewEntityType
  entityId: string
  name: string
  myPublicRating: number | null
  myPrivateRating: number | null
  averageRating: number | null
  ratingCount: number
  /** How many of the other users wrote a public review */
  reviewCount: number
  myHasPublicReview: boolean
  myHasPrivateNotes: boolean
}

/** Ratings of one book, podcast, author or series, as listed for a whole library */
export interface LibraryRating {
  id: string
  myPublicRating: number | null
  myPrivateRating: number | null
  /** Average of the other users' public ratings. The user's own rating is left out. */
  averageRating: number | null
  ratingCount: number
  /** How many of the other users wrote a public review */
  reviewCount: number
  /** Whether the user wrote a public review of their own */
  myHasPublicReview: boolean
  /** Whether the user wrote private notes */
  myHasPrivateNotes: boolean
}

/** The ratings of one thing, whichever request they came from */
export type EntityRatings = Omit<LibraryRating, 'id'>

/** Ratings of an author, with the two ways lists write the author's name */
export type AuthorRating = LibraryRating & { name: string; lastFirst: string | null }

export interface LibraryRatingsResponse {
  /** Books or podcasts, by the type of library */
  items: LibraryRating[]
  authors: AuthorRating[]
  series: LibraryRating[]
}

export interface EntityReviewsResponse {
  entityType: ReviewEntityType
  entityId: string
  /** Book or podcast title, author name or series name */
  name: string
  mine: OwnReview | null
  reviews: PublicReview[]
  averageRating: number | null
  ratingCount: number
  related: RelatedReviewSummary[]
}

export interface ReviewUpdatePayload {
  publicRating: number | null
  publicReview: string | null
  privateRating: number | null
  privateNotes: string | null
}

export interface ReviewSettings {
  promptOnFinish: boolean
}
