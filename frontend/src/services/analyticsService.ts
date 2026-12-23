import type { AnalyticsData } from '../types/analytics'

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:8082/api'

export async function getAnalytics(): Promise<AnalyticsData> {
  const response = await fetch(`${API_URL}/analytics`)

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(error?.message || `HTTP error ${response.status}`)
  }

  return response.json()
}
