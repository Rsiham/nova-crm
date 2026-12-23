export interface MonthlyForecast {
  month: string
  amount: number
  count: number
}

export interface Distribution {
  label: string
  count: number
}

export interface AnalyticsData {
  winRate: number
  averageWonDeal: number
  customerRate: number
  taskCompletionRate: number
  totalContacts: number
  totalCompanies: number
  totalOpportunities: number
  totalWonRevenue: number
  openPipelineValue: number
  contactDistribution: Distribution[]
  dealDistribution: Distribution[]
  industryDistribution: Distribution[]
  taskDistribution: Distribution[]
  salesForecast: MonthlyForecast[]
}
