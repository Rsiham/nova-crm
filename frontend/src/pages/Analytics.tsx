import SalesForecastChart from '../components/SalesForecastChart'
import { exportAnalytics } from '../utils/exportAnalytics'
import { Download } from 'lucide-react'
import { useEffect, useState } from 'react'

import {
  Target,
  DollarSign,
  Users,
  ListChecks,
} from 'lucide-react'

import StatCard from '../components/StatCard'
import DistributionChart from '../components/DistributionChart'

import type { AnalyticsData } from '../types/analytics'
import { getAnalytics } from '../services/analyticsService'

import './Dashboard.css'
import './Analytics.css'

const formatMoney = (value: number) =>
  new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
  }).format(value)

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    getAnalytics()
      .then((result) => {
        if (active) setData(result)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  if (loading) return <p>Loading analytics...</p>

  if (error || !data) {
    return (
      <p role="alert">
        {error || 'Analytics unavailable'}
      </p>
    )
  }

  return (
    <section className="dashboard analytics">
      <header className="dashboard-heading analytics-header">
        <div>
          <h1>Analytics</h1>
          <p>Business performance and sales insights.</p>
        </div>

        <button
          className="analytics-export"
          onClick={() => exportAnalytics(data)}
        >
          <Download size={18} />
          Export CSV
        </button>
      </header>

      <div className="stats-grid">
        <StatCard
          title="Win Rate"
          value={`${data.winRate}%`}
          change="Won deals among closed deals"
          icon={Target}
        />

        <StatCard
          title="Average Won Deal"
          value={formatMoney(data.averageWonDeal)}
          change="Average value of won deals"
          icon={DollarSign}
        />

        <StatCard
          title="Customer Rate"
          value={`${data.customerRate}%`}
          change="Customers among all contacts"
          icon={Users}
        />

        <StatCard
          title="Task Completion"
          value={`${data.taskCompletionRate}%`}
          change="Completed tasks among all tasks"
          icon={ListChecks}
        />
      </div>

      <div className="analytics-charts-grid">
        <DistributionChart
          title="Contact Distribution"
          subtitle="Contacts by status"
          data={data.contactDistribution}
        />

        <DistributionChart
          title="Deal Distribution"
          subtitle="Opportunities by outcome"
          data={data.dealDistribution}
        />

        <DistributionChart
          title="Industry Distribution"
          subtitle="Companies by industry"
          data={data.industryDistribution}
        />

        <DistributionChart
          title="Task Distribution"
          subtitle="Tasks by status"
          data={data.taskDistribution}
        />
      </div>

      <SalesForecastChart forecast={data.salesForecast} />

      <p className="analytics-note">
        Metrics reflect current records.
        Rates without eligible records are displayed as zero.
      </p>
    </section>
  )
}
