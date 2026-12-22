import type { Contact, ContactRequest } from '../types/contact'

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

export function getContacts(): Promise<Contact[]> {
  return request<Contact[]>('/contacts')
}

export function getContactById(id: number): Promise<Contact> {
  return request<Contact>(`/contacts/${id}`)
}

export function createContact(data: ContactRequest): Promise<Contact> {
  return request<Contact>('/contacts', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export function updateContact(
  id: number,
  data: ContactRequest
): Promise<Contact> {
  return request<Contact>(`/contacts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export function deleteContact(id: number): Promise<void> {
  return request<void>(`/contacts/${id}`, {
    method: 'DELETE'
  })
}
