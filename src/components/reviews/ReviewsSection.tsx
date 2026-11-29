'use client'

import Btn from '@/components/ui/Btn'
import CollapsibleSection from '@/components/widgets/CollapsibleSection'
import { useUser } from '@/contexts/UserContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import type { EntityReviewsResponse } from '@/types/reviews'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import ReviewList, { getReviewCount } from './ReviewList'
import ReviewModal from './ReviewModal'

/** What the ratings row higher up the page can ask of the section */
export interface ReviewsSectionHandle {
  /** Opens the section and brings it into view */
  showReviews: () => void
  /** Opens the user's own review for rating and writing */
  editReview: () => void
}

interface ReviewsSectionProps {
  data: EntityReviewsResponse
  /** Book or podcast title */
  entityName: string
  /** Called after the user's review or another user's public review changes */
  onChanged: () => void
  ref?: Ref<ReviewsSectionHandle>
}

/**
 * Collapsible list of reviews, shown with the other sections on the item page. The button to rate and review
 * is in its header, so it is there while the section is closed.
 */
export default function ReviewsSection({ data, entityName, onChanged, ref }: ReviewsSectionProps) {
  const t = useTypeSafeTranslations()
  const { user } = useUser()
  const containerRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [showRequests, setShowRequests] = useState(0)

  useImperativeHandle(
    ref,
    () => ({
      showReviews: () => {
        setExpanded(true)
        setShowRequests((count) => count + 1)
      },
      editReview: () => setEditing(true)
    }),
    []
  )

  // Bring the section into view each time it is asked for, also when it is already open.
  // Waits for the expand transition so the reviews are included, not just the header.
  useEffect(() => {
    if (!showRequests) return
    const timeout = setTimeout(() => containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 150)
    return () => clearTimeout(timeout)
  }, [showRequests])

  const headerActions =
    user.type !== 'guest' ? (
      <Btn size="small" className="me-2" onClick={() => setEditing(true)}>
        {data.mine ? t('ButtonEditReview') : t('ButtonRateAndReview')}
      </Btn>
    ) : undefined

  return (
    <div ref={containerRef}>
      <CollapsibleSection
        title={t('HeaderReviews')}
        count={getReviewCount(data)}
        expanded={expanded}
        onExpandedChange={setExpanded}
        headerActions={headerActions}
      >
        <ReviewList data={data} onChanged={onChanged} className="px-4 py-4 md:px-6" />
      </CollapsibleSection>
      <ReviewModal
        isOpen={editing}
        onClose={() => setEditing(false)}
        entityType={data.entityType}
        entityId={data.entityId}
        entityName={entityName}
        review={data.mine}
        onSaved={onChanged}
      />
    </div>
  )
}
