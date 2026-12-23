import type {
  Opportunity,
  OpportunityRequest,
  OpportunityStage
} from '../types/opportunity'

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:8082/api'

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    }
  )

  if (!response.ok) {
    const error = await response.json().catch(() => null)

    throw new Error(
      error?.message ||
      `Request failed: ${response.status}`
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export function getOpportunities() {
  return request<Opportunity[]>('/opportunities')
}

export function getOpportunityById(id: number) {
  return request<Opportunity>(`/opportunities/${id}`)
}

export function createOpportunity(
  data: OpportunityRequest
) {
  return request<Opportunity>('/opportunities', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export function updateOpportunity(
  id: number,
  data: OpportunityRequest
) {
  return request<Opportunity>(`/opportunities/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export function updateOpportunityStage(
  id: number,
  stage: OpportunityStage
) {
  return request<Opportunity>(
    `/opportunities/${id}/stage`,
    {
      method: 'PATCH',
      body: JSON.stringify({ stage })
    }
  )
}

export function deleteOpportunity(id: number) {
  return request<void>(`/opportunities/${id}`, {
    method: 'DELETE'
  })
}
