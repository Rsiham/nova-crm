import type { Company, CompanyRequest } from '../types/company'

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:8082/api'

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers
    }
  })

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      error?.message || `HTTP error ${response.status}`
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json()
}

export function getCompanies(): Promise<Company[]> {
  return request<Company[]>('/companies')
}

export function getCompanyById(id: number): Promise<Company> {
  return request<Company>(`/companies/${id}`)
}

export function createCompany(data: CompanyRequest): Promise<Company> {
  return request<Company>('/companies', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export function updateCompany(
  id: number,
  data: CompanyRequest
): Promise<Company> {
  return request<Company>(`/companies/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export function deleteCompany(id: number): Promise<void> {
  return request<void>(`/companies/${id}`, {
    method: 'DELETE'
  })
}
