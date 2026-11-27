'use client'

import { updateReviewSettingsAction } from '@/app/actions/reviewActions'
import ToggleSwitch from '@/components/ui/ToggleSwitch'
import { useGlobalToast } from '@/contexts/ToastContext'
import { useUser } from '@/contexts/UserContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { useState } from 'react'

/** Account setting: ask to rate a book when the user finishes it or removes it from continue listening */
export default function ReviewPromptSetting() {
  const t = useTypeSafeTranslations()
  const { showToast } = useGlobalToast()
  const { serverSettings, user } = useUser()
  const [processing, setProcessing] = useState(false)

  const isAvailable = serverSettings.reviewsEnabled && user.type !== 'guest'

  const handleChange = async (value: boolean) => {
    setProcessing(true)
    try {
      // The server sends the updated user to this client, which moves the switch
      await updateReviewSettingsAction({ promptOnFinish: value })
    } catch (error) {
      console.error('Failed to update review settings', error)
      showToast(t('ToastFailedToUpdate'), { type: 'error' })
    } finally {
      setProcessing(false)
    }
  }

  if (!isAvailable) return null

  return <ToggleSwitch label={t('LabelReviewPromptOnFinish')} value={user.reviewPromptOnFinish} onChange={handleChange} disabled={processing} />
}
