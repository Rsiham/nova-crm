import { apiRequest } from './apiClient'
import type { DashboardData } from '../types/dashboard'

export function getDashboard(): Promise<DashboardData> {
  return apiRequest<DashboardData>('/dashboard')
}
