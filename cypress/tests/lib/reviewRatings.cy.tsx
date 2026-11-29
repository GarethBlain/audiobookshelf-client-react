import { getRatingKindOfKey, getRatingMark, splitAuthorLine, splitLastFirstAuthorLine } from '@/lib/reviewRatings'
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

describe('splitLastFirstAuthorLine', () => {
  it('returns each author in order', () => {
    expect(splitLastFirstAuthorLine('Fourth, Kit, Explicit, Jo, Writer, Ivo', ['Kit Fourth', 'Jo Explicit', 'Ivo Writer'])).to.deep.eq([
      'Fourth, Kit',
      'Explicit, Jo',
      'Writer, Ivo'
    ])
    expect(splitLastFirstAuthorLine('Writer, Ann', ['Ann Writer'])).to.deep.eq(['Writer, Ann'])
  })

  it('keeps an author with one name or with several whole', () => {
    expect(splitLastFirstAuthorLine('Plato, Writer, Ann', ['Plato', 'Ann Writer'])).to.deep.eq(['Plato', 'Writer, Ann'])
    expect(splitLastFirstAuthorLine('Le Guin, Ursula K., Plato', ['Ursula K. Le Guin', 'Plato'])).to.deep.eq(['Le Guin, Ursula K.', 'Plato'])
  })

  it('returns null when the line is not those authors', () => {
    expect(splitLastFirstAuthorLine('1997', ['Ann Writer'])).to.eq(null)
    expect(splitLastFirstAuthorLine('Writer, Ann, Fourth, Kit', ['Ann Writer'])).to.eq(null)
    expect(splitLastFirstAuthorLine('Writer, Ann', ['Ann Writer', 'Kit Fourth'])).to.eq(null)
    expect(splitLastFirstAuthorLine('Writer, Anne', ['Ann Writer'])).to.eq(null)
  })
})
