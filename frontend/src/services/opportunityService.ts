import { apiRequest } from './apiClient'
import type {
  Opportunity,
  OpportunityRequest,
  OpportunityStage
} from '../types/opportunity'

export function getOpportunities() {
  return apiRequest<Opportunity[]>('/opportunities')
}

export function getOpportunityById(id: number) {
  return apiRequest<Opportunity>(`/opportunities/${id}`)
}

export function createOpportunity(
  data: OpportunityRequest
) {
  return apiRequest<Opportunity>('/opportunities', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export function updateOpportunity(
  id: number,
  data: OpportunityRequest
) {
  return apiRequest<Opportunity>(`/opportunities/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export function updateOpportunityStage(
  id: number,
  stage: OpportunityStage
) {
  return apiRequest<Opportunity>(
    `/opportunities/${id}/stage`,
    {
      method: 'PATCH',
      body: JSON.stringify({ stage })
    }
  )
}

export function deleteOpportunity(id: number) {
  return apiRequest<void>(`/opportunities/${id}`, {
    method: 'DELETE'
  })
}
