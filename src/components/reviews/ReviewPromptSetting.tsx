'use client'

import { getReviewSettingsAction, updateReviewSettingsAction } from '@/app/actions/reviewActions'
import ToggleSwitch from '@/components/ui/ToggleSwitch'
import { useGlobalToast } from '@/contexts/ToastContext'
import { useUser } from '@/contexts/UserContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { useEffect, useState } from 'react'

/** Account setting: ask to rate a book when the user finishes it or removes it from continue listening */
export default function ReviewPromptSetting() {
  const t = useTypeSafeTranslations()
  const { showToast } = useGlobalToast()
  const { serverSettings, user } = useUser()
  const [promptOnFinish, setPromptOnFinish] = useState<boolean | null>(null)
  const [processing, setProcessing] = useState(false)

  const isAvailable = serverSettings?.reviewsEnabled !== false && user.type !== 'guest'

  useEffect(() => {
    if (!isAvailable) return
    getReviewSettingsAction()
      .then((settings) => setPromptOnFinish(settings.promptOnFinish))
      .catch((error) => console.error('Failed to load review settings', error))
  }, [isAvailable])

  const handleChange = async (value: boolean) => {
    setProcessing(true)
    try {
      const settings = await updateReviewSettingsAction({ promptOnFinish: value })
      setPromptOnFinish(settings.promptOnFinish)
    } catch (error) {
      console.error('Failed to update review settings', error)
      showToast(t('ToastFailedToUpdate'), { type: 'error' })
    } finally {
      setProcessing(false)
    }
  }

  if (!isAvailable || promptOnFinish === null) return null

  return <ToggleSwitch label={t('LabelReviewPromptOnFinish')} value={promptOnFinish} onChange={handleChange} disabled={processing} />
}
