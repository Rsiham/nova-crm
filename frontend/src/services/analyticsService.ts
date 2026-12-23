import { apiRequest } from './apiClient'
import type { AnalyticsData } from '../types/analytics'

export function getAnalytics(): Promise<AnalyticsData> {
  return apiRequest<AnalyticsData>('/analytics')
}
