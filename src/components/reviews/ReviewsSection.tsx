'use client'

import CollapsibleSection from '@/components/widgets/CollapsibleSection'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import type { EntityReviewsResponse } from '@/types/reviews'
import { useEffect, useRef } from 'react'
import ReviewList, { getReviewCount } from './ReviewList'

interface ReviewsSectionProps {
  data: EntityReviewsResponse
  expanded: boolean
  onExpandedChange: (expanded: boolean) => void
  /** Called after an admin removes another user's public review */
  onChanged: () => void
}

/**
 * Collapsible list of reviews, shown with the other sections on the item page
 */
export default function ReviewsSection({ data, expanded, onExpandedChange, onChanged }: ReviewsSectionProps) {
  const t = useTypeSafeTranslations()
  const containerRef = useRef<HTMLDivElement>(null)

  // Bring the section into view when it is opened from the ratings row higher up the page.
  // Waits for the expand transition so the reviews are included, not just the header.
  useEffect(() => {
    if (!expanded) return
    const timeout = setTimeout(() => containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 150)
    return () => clearTimeout(timeout)
  }, [expanded])

  return (
    <div ref={containerRef}>
      <CollapsibleSection title={t('HeaderReviews')} count={getReviewCount(data)} expanded={expanded} onExpandedChange={onExpandedChange}>
        <ReviewList data={data} onChanged={onChanged} className="px-4 py-4 md:px-6" />
      </CollapsibleSection>
    </div>
  )
}
