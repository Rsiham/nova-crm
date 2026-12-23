import { apiRequest } from './apiClient'
import type { Contact, ContactRequest } from '../types/contact'

export function getContacts(): Promise<Contact[]> {
  return apiRequest<Contact[]>('/contacts')
}

export function getContactById(id: number): Promise<Contact> {
  return apiRequest<Contact>(`/contacts/${id}`)
}

export function createContact(data: ContactRequest): Promise<Contact> {
  return apiRequest<Contact>('/contacts', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export function updateContact(
  id: number,
  data: ContactRequest
): Promise<Contact> {
  return apiRequest<Contact>(`/contacts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export function deleteContact(id: number): Promise<void> {
  return apiRequest<void>(`/contacts/${id}`, {
    method: 'DELETE'
  })
}
