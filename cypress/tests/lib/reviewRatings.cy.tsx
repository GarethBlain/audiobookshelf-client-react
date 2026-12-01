import { findRatedAuthors, getRatingKindOfKey, getRatingMark } from '@/lib/reviewRatings'
import type { LibraryRating } from '@/types/reviews'

function makeRating(overrides: Partial<LibraryRating> = {}): LibraryRating {
  return {
    id: 'book-1',
    myPublicRating: null,
    myPrivateRating: null,
    averageRating: null,
    ratingCount: 0,
    reviewCount: 0,
    myHasPublicReview: false,
    myHasPrivateNotes: false,
    ...overrides
  }
}

describe('getRatingMark', () => {
  it('shows the private rating when the user has one', () => {
    const rating = makeRating({ myPrivateRating: 5, myPublicRating: 4, averageRating: 3.2, ratingCount: 6 })

    expect(getRatingMark(rating)).to.deep.eq({ kind: 'private', value: 5, note: null })
  })

  it('falls back to the public rating of the user', () => {
    const rating = makeRating({ myPublicRating: 4, averageRating: 3.2, ratingCount: 6 })

    expect(getRatingMark(rating)).to.deep.eq({ kind: 'public', value: 4, note: null })
  })

  it('falls back to the average when the user has not rated', () => {
    const rating = makeRating({ averageRating: 3.2, ratingCount: 6 })

    expect(getRatingMark(rating)).to.deep.eq({ kind: 'average', value: 3.2, note: null })
  })

  it('shows nothing when there is no rating', () => {
    expect(getRatingMark(makeRating())).to.eq(null)
    expect(getRatingMark(undefined)).to.eq(null)
  })

  it('does not mention notes of the kind shown or below it', () => {
    const rating = makeRating({ myPrivateRating: 4, myHasPrivateNotes: true, myHasPublicReview: true })
    expect(getRatingMark(rating)).to.deep.eq({ kind: 'private', value: 4, note: null })
    expect(getRatingMark(makeRating({ myPublicRating: 5, myHasPublicReview: true }))).to.deep.eq({ kind: 'public', value: 5, note: null })
  })

  it('mentions notes of a higher kind that has no stars, the private ones first', () => {
    expect(getRatingMark(makeRating({ myPublicRating: 5, myHasPrivateNotes: true }))).to.deep.eq({ kind: 'public', value: 5, note: 'private' })
    const average = { averageRating: 3.5, ratingCount: 4 }
    expect(getRatingMark(makeRating({ ...average, myHasPublicReview: true }))).to.deep.eq({ kind: 'average', value: 3.5, note: 'public' })
    expect(getRatingMark(makeRating({ ...average, myHasPublicReview: true, myHasPrivateNotes: true }))).to.deep.eq({
      kind: 'average',
      value: 3.5,
      note: 'private'
    })
  })

  it('shows the user notes or review on their own when nothing has stars', () => {
    expect(getRatingMark(makeRating({ myHasPublicReview: true }))).to.deep.eq({ kind: 'public', value: null, note: 'public' })
    expect(getRatingMark(makeRating({ myHasPublicReview: true, myHasPrivateNotes: true }))).to.deep.eq({ kind: 'private', value: null, note: 'private' })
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

describe('findRatedAuthors', () => {
  const texts = (pieces: { text: string; author?: string }[]) => pieces.map((piece) => (piece.author ? `${piece.text}=${piece.author}` : piece.text))

  it('finds the rated authors and keeps the others as text', () => {
    const rated = new Map([
      ['Kit Fourth', 'kit'],
      ['Ivo Writer', 'ivo']
    ])

    expect(texts(findRatedAuthors('Kit Fourth, Jo Explicit, Ivo Writer', rated))).to.deep.eq(['Kit Fourth=kit', 'Jo Explicit', 'Ivo Writer=ivo'])
    expect(texts(findRatedAuthors('Ann Writer', rated))).to.deep.eq(['Ann Writer'])
  })

  it('finds an author whose name has a comma in it', () => {
    const rated = new Map([
      ['Fourth, Kit', 'kit'],
      ['Plato', 'plato'],
      ['Author 01 (mine: nothing, others: nobody)', 'one']
    ])

    expect(texts(findRatedAuthors('Fourth, Kit, Explicit, Jo, Plato', rated))).to.deep.eq(['Fourth, Kit=kit', 'Explicit', 'Jo', 'Plato=plato'])
    expect(texts(findRatedAuthors('Author 08, Author 01 (mine: nothing, others: nobody)', rated))).to.deep.eq([
      'Author 08',
      'Author 01 (mine: nothing, others: nobody)=one'
    ])
  })

  it('gives the line back when its pieces are joined', () => {
    const line = '08, Author, 01, Author'
    const pieces = findRatedAuthors(line, new Map([['08, Author', 'eight']]))

    expect(texts(pieces)).to.deep.eq(['08, Author=eight', '01', 'Author'])
    expect(pieces.map((piece) => piece.text).join(', ')).to.eq(line)
    expect(texts(findRatedAuthors('1997', new Map([['08, Author', 'eight']])))).to.deep.eq(['1997'])
  })
})
