export type ContactStatus = 'Lead' | 'Prospect' | 'Customer'

export interface Contact {
  id: number
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  jobTitle: string
  status: ContactStatus
  createdAt: string
}
