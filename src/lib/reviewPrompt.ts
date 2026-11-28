import type { MediaProgress } from '@/types/api'

/** A book that left this tab's player this recently still counts as played here, as the player can close before its finished progress arrives */
export const PLAYER_CLOSED_GRACE_MS = 10000

/** The user is done with a book once it is finished or removed from continue listening */
function isDone(progress: MediaProgress) {
  return progress.isFinished || !!progress.hideFromContinueListening
}

/**
 * The id of the book to ask the user to rate after their media progress changed, or null to not ask.
 * Asks when exactly one book became done, and only in the tab the user is looking at or the tab that played the book.
 *
 * @param leftPlayerAt When each library item left this tab's player, null while it is loaded
 */
export function getBookIdToRate(
  previousProgress: MediaProgress[],
  mediaProgress: MediaProgress[],
  leftPlayerAt: Map<string, number | null>,
  isTabVisible: boolean
): string | null {
  const wasDone = new Set(previousProgress.filter(isDone).map((progress) => progress.id))
  const newlyDone = mediaProgress.filter((progress) => progress.mediaItemType === 'book' && isDone(progress) && !wasDone.has(progress.id))

  // Several books changing at once is a batch update, which the finished-unrated shelf covers
  if (newlyDone.length !== 1) return null
  const { mediaItemId: bookId, libraryItemId } = newlyDone[0]
  if (!bookId) return null

  const leftAt = leftPlayerAt.get(libraryItemId)
  const playedHere = leftAt === null || (leftAt !== undefined && Date.now() - leftAt < PLAYER_CLOSED_GRACE_MS)
  if (!isTabVisible && !playedHere) return null

  return bookId
}
