'use server'

import { apiRequest } from '@/lib/api'
import type { EntityReviewsResponse, OwnReview, ReviewEntityType, ReviewSettings, ReviewUpdatePayload } from '@/types/reviews'

function reviewPath(entityType: ReviewEntityType, entityId: string) {
  return `/api/reviews/${entityType}/${encodeURIComponent(entityId)}`
}

export async function getEntityReviewsAction(entityType: ReviewEntityType, entityId: string): Promise<EntityReviewsResponse> {
  return apiRequest<EntityReviewsResponse>(reviewPath(entityType, entityId))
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

export async function getReviewSettingsAction(): Promise<ReviewSettings> {
  return apiRequest<ReviewSettings>('/api/reviews/settings')
}

export async function updateReviewSettingsAction(settings: ReviewSettings): Promise<ReviewSettings> {
  return apiRequest<ReviewSettings>('/api/reviews/settings', {
    method: 'PATCH',
    body: JSON.stringify(settings)
  })
}
