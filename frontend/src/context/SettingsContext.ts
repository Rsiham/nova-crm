import { createContext, useContext } from 'react'

import type {
  WorkspaceSettings,
  WorkspaceSettingsRequest,
} from '../types/settings'

interface SettingsContextValue {
  settings: WorkspaceSettings | null
  loading: boolean
  error: string
  saveSettings: (data: WorkspaceSettingsRequest) => Promise<void>
}

export const SettingsContext =
  createContext<SettingsContextValue | undefined>(undefined)

export function useSettings() {
  const context = useContext(SettingsContext)

  if (!context) {
    throw new Error('SettingsProvider is missing')
  }

  return context
}
