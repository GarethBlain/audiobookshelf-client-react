import { PLAYER_CLOSED_GRACE_MS, getBookIdToRate } from '@/lib/reviewPrompt'
import type { MediaProgress } from '@/types/api'

function makeProgress(index: number, overrides: Partial<MediaProgress> = {}): MediaProgress {
  return {
    id: `progress-${index}`,
    libraryItemId: `item-${index}`,
    mediaItemId: `book-${index}`,
    mediaItemType: 'book',
    isFinished: false,
    hideFromContinueListening: false,
    ...overrides
  } as MediaProgress
}

const neverPlayedHere = new Map<string, number | null>()

describe('getBookIdToRate', () => {
  describe('in the tab the user is looking at', () => {
    it('asks about a book that was just finished', () => {
      const previous = [makeProgress(1), makeProgress(2)]
      const current = [makeProgress(1), makeProgress(2, { isFinished: true })]

      expect(getBookIdToRate(previous, current, neverPlayedHere, true)).to.eq('book-2')
    })

    it('asks about a book that was just removed from continue listening', () => {
      const previous = [makeProgress(1)]
      const current = [makeProgress(1, { hideFromContinueListening: true })]

      expect(getBookIdToRate(previous, current, neverPlayedHere, true)).to.eq('book-1')
    })

    it('asks about a book that was marked as finished without being started', () => {
      const previous = [makeProgress(1)]
      const current = [makeProgress(1), makeProgress(2, { isFinished: true })]

      expect(getBookIdToRate(previous, current, neverPlayedHere, true)).to.eq('book-2')
    })

    it('does not ask when no book became done', () => {
      const previous = [makeProgress(1, { currentTime: 10 })]
      const current = [makeProgress(1, { currentTime: 20 })]

      expect(getBookIdToRate(previous, current, neverPlayedHere, true)).to.eq(null)
    })

    it('does not ask about a book the user was already done with', () => {
      const previous = [makeProgress(1, { isFinished: true })]
      const current = [makeProgress(1, { isFinished: true, hideFromContinueListening: true })]

      expect(getBookIdToRate(previous, current, neverPlayedHere, true)).to.eq(null)
    })

    it('does not ask when several books became done at once', () => {
      const previous = [makeProgress(1), makeProgress(2)]
      const current = [makeProgress(1, { isFinished: true }), makeProgress(2, { isFinished: true })]

      expect(getBookIdToRate(previous, current, neverPlayedHere, true)).to.eq(null)
    })

    it('does not ask about a podcast episode', () => {
      const previous = [makeProgress(1, { mediaItemType: 'podcastEpisode' })]
      const current = [makeProgress(1, { mediaItemType: 'podcastEpisode', isFinished: true })]

      expect(getBookIdToRate(previous, current, neverPlayedHere, true)).to.eq(null)
    })
  })

  describe('in a tab the user is not looking at', () => {
    const previous = [makeProgress(1)]
    const current = [makeProgress(1, { isFinished: true })]

    it('does not ask about a book this tab did not play', () => {
      expect(getBookIdToRate(previous, current, neverPlayedHere, false)).to.eq(null)
    })

    it('asks about the book loaded in the player in this tab', () => {
      const leftPlayerAt = new Map([['item-1', null]])

      expect(getBookIdToRate(previous, current, leftPlayerAt, false)).to.eq('book-1')
    })

    it('asks about a book that just left the player in this tab', () => {
      const leftPlayerAt = new Map([['item-1', Date.now() - PLAYER_CLOSED_GRACE_MS / 2]])

      expect(getBookIdToRate(previous, current, leftPlayerAt, false)).to.eq('book-1')
    })

    it('does not ask about a book that left the player in this tab a while ago', () => {
      const leftPlayerAt = new Map([['item-1', Date.now() - PLAYER_CLOSED_GRACE_MS * 2]])

      expect(getBookIdToRate(previous, current, leftPlayerAt, false)).to.eq(null)
    })

    it('does not ask about a book when a different one is loaded in the player in this tab', () => {
      const leftPlayerAt = new Map([['item-2', null]])

      expect(getBookIdToRate(previous, current, leftPlayerAt, false)).to.eq(null)
    })
  })
})
