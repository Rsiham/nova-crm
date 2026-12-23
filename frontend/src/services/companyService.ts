import { apiRequest } from './apiClient'
import type { Company, CompanyRequest } from '../types/company'

export function getCompanies(): Promise<Company[]> {
  return apiRequest<Company[]>('/companies')
}

export function getCompanyById(id: number): Promise<Company> {
  return apiRequest<Company>(`/companies/${id}`)
}

export function createCompany(data: CompanyRequest): Promise<Company> {
  return apiRequest<Company>('/companies', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export function updateCompany(
  id: number,
  data: CompanyRequest
): Promise<Company> {
  return apiRequest<Company>(`/companies/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export function deleteCompany(id: number): Promise<void> {
  return apiRequest<void>(`/companies/${id}`, {
    method: 'DELETE'
  })
}
