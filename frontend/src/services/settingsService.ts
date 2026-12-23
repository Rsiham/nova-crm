import type {
  WorkspaceSettings,
  WorkspaceSettingsRequest,
} from '../types/settings'

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:8082/api'

async function request(
  options?: RequestInit
): Promise<WorkspaceSettings> {
  const response = await fetch(`${API_URL}/settings`, options)

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(error?.message || `HTTP error ${response.status}`)
  }

  return response.json()
}

export function getSettings() {
  return request()
}

export function updateSettings(data: WorkspaceSettingsRequest) {
  return request({
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
}
