export type OpportunityStage =
  | 'NEW'
  | 'QUALIFIED'
  | 'PROPOSAL'
  | 'NEGOTIATION'
  | 'WON'
  | 'LOST'

export interface Opportunity {
  id: number
  title: string
  description: string | null
  amount: number
  stage: OpportunityStage
  companyId: number | null
  companyName: string | null
  contactId: number | null
  contactName: string | null
  expectedCloseDate: string | null
  createdAt: string
  updatedAt: string
}

export type OpportunityRequest = Omit<
  Opportunity,
  'id' | 'companyName' | 'contactName' |
  'createdAt' | 'updatedAt'
>
