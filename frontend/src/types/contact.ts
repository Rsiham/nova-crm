export type ContactStatus = 'LEAD' | 'PROSPECT' | 'CUSTOMER'

export interface Contact {
  id: number
  firstName: string
  lastName: string
  email: string | null
  phone: string | null
  company: string | null
  companyId: number | null
  jobTitle: string | null
  status: ContactStatus
  createdAt: string
}

export type ContactRequest = Omit<Contact, 'id' | 'createdAt'>
