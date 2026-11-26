// Ratings & reviews of books, authors and series

export type ReviewEntityType = 'book' | 'author' | 'series'

/** The current user's own review: public part (visible to other users) and private part (only the owner) */
export interface OwnReview {
  id: string
  entityType: ReviewEntityType
  entityId: string
  title: string | null
  authorName: string | null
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
  userId: string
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
}

export interface EntityReviewsResponse {
  entityType: ReviewEntityType
  entityId: string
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
