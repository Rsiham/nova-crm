import { apiRequest } from './apiClient'

import type {
  WorkspaceSettings,
  WorkspaceSettingsRequest,
} from '../types/settings'

export function getSettings() {
  return apiRequest<WorkspaceSettings>('/settings')
}

export function updateSettings(data: WorkspaceSettingsRequest) {
  return apiRequest<WorkspaceSettings>('/settings', {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}
