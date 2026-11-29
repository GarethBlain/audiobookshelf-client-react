import { getListRatingKinds, getRatingFilterItems, getRatingFilterText, getRatingSortItems } from '@/components/reviews/ratingSortFilterItems'
import type { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { filterEncode } from '@/lib/filterUtils'

/** Stands in for the translate function: the key, then any values it was given */
const t = ((key: string, values?: Record<string, unknown>) => [key, ...Object.values(values ?? {})].join(' ')) as ReturnType<typeof useTypeSafeTranslations>

describe('rating sort and filter menu items', () => {
  it('offers one sort entry per kind of rating, private first', () => {
    const items = getRatingSortItems(t)

    expect(items.map((item) => item.value)).to.deep.eq(['privateRating', 'publicRating', 'averageRating'])
    expect(items.map((item) => item.text)).to.deep.eq(['LabelReviewPrivateRating', 'LabelReviewPublicRating', 'LabelReviewAverageRating'])
  })

  it('puts the icon after the name, so the name lines up with the rest of the menu', () => {
    for (const item of [...getRatingSortItems(t), ...getRatingFilterItems(t, true)]) {
      expect(item.textIcon).to.not.eq(undefined)
      expect(item.leftIcon).to.eq(undefined)
    }
  })

  it('offers one filter group per kind of rating, each with its own values', () => {
    const [privateGroup, publicGroup, averageGroup] = getRatingFilterItems(t, false)

    const ownValues = ['5', '4', '3', '2', '1', '4+', '3+', '2-', 'none']

    expect(privateGroup.value).to.eq('privateRating')
    expect(privateGroup.subitems?.map((subitem) => subitem.value)).to.deep.eq(ownValues.map((value) => `privateRating.${filterEncode(value)}`))
    expect(publicGroup.subitems?.map((subitem) => subitem.value)).to.deep.eq(ownValues.map((value) => `publicRating.${filterEncode(value)}`))
    expect(privateGroup.subitems?.map((subitem) => subitem.text)).to.deep.eq([
      'LabelReviewStars 5',
      'LabelReviewStars 4',
      'LabelReviewStars 3',
      'LabelReviewStars 2',
      'LabelReviewStars 1',
      'LabelReviewStarsAndUp 4',
      'LabelReviewStarsAndUp 3',
      'LabelReviewStarsAndUnder 2',
      'LabelReviewNotRated'
    ])
    expect(averageGroup.subitems?.map((subitem) => subitem.value)).to.deep.eq(['4+', '3+', '2+', 'none'].map((value) => `averageRating.${filterEncode(value)}`))
    expect(averageGroup.subitems?.map((subitem) => subitem.text)).to.deep.eq([
      'LabelReviewStarsAndUp 4',
      'LabelReviewStarsAndUp 3',
      'LabelReviewStarsAndUp 2',
      'LabelReviewNotRated'
    ])
  })

  it('starts a new group of rows at the ranges and at not rated', () => {
    const [privateGroup, publicGroup, averageGroup] = getRatingFilterItems(t, true)
    const groupStarts = (group: typeof privateGroup) => group.subitems?.filter((subitem) => subitem.startsGroup).map((subitem) => subitem.text)

    expect(groupStarts(privateGroup)).to.deep.eq(['LabelReviewStarsAndUp 4', 'LabelReviewNotRated'])
    expect(groupStarts(publicGroup)).to.deep.eq(['LabelReviewStarsAndUp 4', 'LabelReviewNotRated'])
    expect(groupStarts(averageGroup)).to.deep.eq(['LabelReviewNotRated'])
  })

  it('adds finished without that rating to the private and public groups only', () => {
    const [privateGroup, publicGroup, averageGroup] = getRatingFilterItems(t, true)
    const lastValue = (group: typeof privateGroup) => group.subitems?.at(-1)?.value

    expect(lastValue(privateGroup)).to.eq(`privateRating.${filterEncode('finished-none')}`)
    expect(lastValue(publicGroup)).to.eq(`publicRating.${filterEncode('finished-none')}`)
    expect(lastValue(averageGroup)).to.eq(`averageRating.${filterEncode('none')}`)
  })

  it('describes a rating filter that is in use', () => {
    expect(getRatingFilterText(`privateRating.${filterEncode('5')}`, t)).to.eq('LabelReviewFilterWithValue LabelReviewPrivateRating LabelReviewStars 5')
    expect(getRatingFilterText(`averageRating.${filterEncode('4+')}`, t)).to.eq('LabelReviewFilterWithValue LabelReviewAverageRating LabelReviewStarsAndUp 4')
    expect(getRatingFilterText(`privateRating.${filterEncode('2-')}`, t)).to.eq(
      'LabelReviewFilterWithValue LabelReviewPrivateRating LabelReviewStarsAndUnder 2'
    )
    expect(getRatingFilterText(`publicRating.${filterEncode('finished-none')}`, t)).to.eq(
      'LabelReviewFilterWithValue LabelReviewPublicRating LabelReviewFinishedNotRated'
    )
  })

  it('leaves other filters alone', () => {
    expect(getRatingFilterText('all', t)).to.eq(null)
    expect(getRatingFilterText(`genres.${filterEncode('Fantasy')}`, t)).to.eq(null)
    expect(getRatingFilterText(`privateRating.${filterEncode('9')}`, t)).to.eq(null)
    expect(getRatingFilterText(`privateRating.${filterEncode('4-5')}`, t)).to.eq(null)
  })

  it('names the kinds of rating a list is sorted or filtered by, private first', () => {
    expect(getListRatingKinds('averageRating', 'all')).to.deep.eq(['average'])
    expect(getListRatingKinds('media.metadata.title', `publicRating.${filterEncode('4+')}`)).to.deep.eq(['public'])
    expect(getListRatingKinds('averageRating', `privateRating.${filterEncode('5')}`)).to.deep.eq(['private', 'average'])
    expect(getListRatingKinds('publicRating', `publicRating.${filterEncode('2-')}`)).to.deep.eq(['public'])
  })

  it('names no kind of rating for other sorts and filters, or a filter for what is not rated', () => {
    expect(getListRatingKinds('media.metadata.title', 'all')).to.deep.eq([])
    expect(getListRatingKinds(undefined, undefined)).to.deep.eq([])
    expect(getListRatingKinds('addedAt', `genres.${filterEncode('Fantasy')}`)).to.deep.eq([])
    expect(getListRatingKinds('addedAt', `privateRating.${filterEncode('none')}`)).to.deep.eq([])
    expect(getListRatingKinds('addedAt', `publicRating.${filterEncode('finished-none')}`)).to.deep.eq([])
    expect(getListRatingKinds('addedAt', 'privateRating.%')).to.deep.eq([])
  })
})
