import { getRatingKindOfKey, getRatingMark, splitAuthorLine } from '@/lib/reviewRatings'
import type { LibraryRating } from '@/types/reviews'

function makeRating(overrides: Partial<LibraryRating> = {}): LibraryRating {
  return { id: 'book-1', myPublicRating: null, myPrivateRating: null, averageRating: null, ratingCount: 0, ...overrides }
}

describe('getRatingMark', () => {
  it('shows the private rating when the user has one', () => {
    const rating = makeRating({ myPrivateRating: 5, myPublicRating: 4, averageRating: 3.2, ratingCount: 6 })

    expect(getRatingMark(rating)).to.deep.eq({ kind: 'private', value: 5 })
  })

  it('falls back to the public rating of the user', () => {
    const rating = makeRating({ myPublicRating: 4, averageRating: 3.2, ratingCount: 6 })

    expect(getRatingMark(rating)).to.deep.eq({ kind: 'public', value: 4 })
  })

  it('falls back to the average when the user has not rated', () => {
    const rating = makeRating({ averageRating: 3.2, ratingCount: 6 })

    expect(getRatingMark(rating)).to.deep.eq({ kind: 'average', value: 3.2 })
  })

  it('shows nothing when there is no rating', () => {
    expect(getRatingMark(makeRating())).to.eq(null)
    expect(getRatingMark(undefined)).to.eq(null)
  })

  it('tries the given kinds of rating in the given order', () => {
    const rating = makeRating({ myPrivateRating: 5, myPublicRating: 4, averageRating: 3.2, ratingCount: 6 })

    expect(getRatingMark(rating, ['average', 'private', 'public'])).to.deep.eq({ kind: 'average', value: 3.2 })
    expect(getRatingMark(makeRating({ myPrivateRating: 5 }), ['average', 'private', 'public'])).to.deep.eq({ kind: 'private', value: 5 })
  })

  it('leaves out the kinds of rating that are not given', () => {
    const rating = makeRating({ myPublicRating: 4, averageRating: 3.2, ratingCount: 6 })

    expect(getRatingMark(rating, ['private', 'average'])).to.deep.eq({ kind: 'average', value: 3.2 })
    expect(getRatingMark(rating, ['private'])).to.eq(null)
  })
})

describe('getRatingKindOfKey', () => {
  it('returns the kind of rating a sort key stands for', () => {
    expect(getRatingKindOfKey('privateRating')).to.eq('private')
    expect(getRatingKindOfKey('publicRating')).to.eq('public')
    expect(getRatingKindOfKey('averageRating')).to.eq('average')
  })

  it('returns null for other sort keys', () => {
    expect(getRatingKindOfKey('media.metadata.title')).to.eq(null)
    expect(getRatingKindOfKey(undefined)).to.eq(null)
  })
})

describe('splitAuthorLine', () => {
  it('returns each author in order', () => {
    expect(splitAuthorLine('Kit Fourth, Jo Explicit, Ivo Writer')).to.deep.eq(['Kit Fourth', 'Jo Explicit', 'Ivo Writer'])
  })

  it('returns a single author as is', () => {
    expect(splitAuthorLine('Ann Writer')).to.deep.eq(['Ann Writer'])
  })
})
