'use server'

import { apiRequest } from '@/lib/api'
import type { EntityReviewsResponse, LibraryRatingsResponse, OwnReview, ReviewEntityType, ReviewSettings, ReviewUpdatePayload } from '@/types/reviews'

function reviewPath(entityType: ReviewEntityType, entityId: string) {
  return `/api/reviews/${entityType}/${encodeURIComponent(entityId)}`
}

export async function getEntityReviewsAction(entityType: ReviewEntityType, entityId: string): Promise<EntityReviewsResponse> {
  return apiRequest<EntityReviewsResponse>(reviewPath(entityType, entityId))
}

/** Ratings of a library's books or podcasts and of its authors, for showing next to them in lists */
export async function getLibraryRatingsAction(libraryId: string): Promise<LibraryRatingsResponse> {
  return apiRequest<LibraryRatingsResponse>(`/api/libraries/${encodeURIComponent(libraryId)}/ratings`)
}

/** Save the current user's review. Clearing every field removes it. */
export async function saveReviewAction(entityType: ReviewEntityType, entityId: string, payload: ReviewUpdatePayload): Promise<OwnReview | null> {
  const result = await apiRequest<{ review: OwnReview | null }>(reviewPath(entityType, entityId), {
    method: 'PUT',
    body: JSON.stringify(payload)
  })
  return result.review
}

export async function deleteReviewAction(entityType: ReviewEntityType, entityId: string): Promise<void> {
  await apiRequest<void>(reviewPath(entityType, entityId), { method: 'DELETE' })
}

/** Admins only: remove the public part of another user's review */
export async function removePublicReviewAction(reviewId: string): Promise<void> {
  await apiRequest<void>(`/api/reviews/${encodeURIComponent(reviewId)}`, { method: 'DELETE' })
}

export async function updateReviewSettingsAction(settings: ReviewSettings): Promise<ReviewSettings> {
  return apiRequest<ReviewSettings>('/api/reviews/settings', {
    method: 'PATCH',
    body: JSON.stringify(settings)
  })
}
