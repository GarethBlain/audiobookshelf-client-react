'use client'

import ToggleSwitch from '@/components/ui/ToggleSwitch'
import { useLibraryRatings } from '@/contexts/LibraryRatingsContext'
import { useUser } from '@/contexts/UserContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'

/** Account setting: show ratings next to books, podcasts and authors in the library. Kept in this browser. */
export default function ReviewShowRatingsSetting() {
  const t = useTypeSafeTranslations()
  const { serverSettings } = useUser()
  const { showRatings, setShowRatings } = useLibraryRatings()

  if (!serverSettings.reviewsEnabled) return null

  return <ToggleSwitch label={t('LabelReviewShowRatings')} value={showRatings} onChange={setShowRatings} />
}
