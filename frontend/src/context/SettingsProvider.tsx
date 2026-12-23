import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { SettingsContext } from './SettingsContext'

import type {
  WorkspaceSettings,
  WorkspaceSettingsRequest,
} from '../types/settings'

import {
  getSettings,
  updateSettings,
} from '../services/settingsService'

export default function SettingsProvider({
  children,
}: {
  children: ReactNode
}) {
  const [settings, setSettings] =
    useState<WorkspaceSettings | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    getSettings()
      .then((data) => {
        if (active) setSettings(data)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function saveSettings(data: WorkspaceSettingsRequest) {
    const updated = await updateSettings(data)
    setSettings(updated)
    setError('')
  }

  return (
    <SettingsContext.Provider
      value={{ settings, loading, error, saveSettings }}
    >
      {children}
    </SettingsContext.Provider>
  )
}
