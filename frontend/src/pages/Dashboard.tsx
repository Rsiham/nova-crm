import { useAuth } from '../context/AuthContext'
import RecentActivities from '../components/RecentActivities'
import UpcomingTasks from '../components/UpcomingTasks'
import { updateTaskStatus } from '../services/taskService'
import { useEffect, useState } from 'react'

import RevenueChart from '../components/RevenueChart'
import PipelineChart from '../components/PipelineChart'
import StatCard from '../components/StatCard'

import {
  Users,
  Building2,
  BriefcaseBusiness,
  DollarSign,
} from 'lucide-react'

import type { DashboardData } from '../types/dashboard'
import { getDashboard } from '../services/dashboardService'

import './Dashboard.css'

const formatMoney = (value: number) =>
  new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 2,
  }).format(value)

export default function Dashboard() {
  const { user, canEdit, isDemo } = useAuth()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    getDashboard()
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

  async function completeTask(id: number) {
    if (!canEdit) return
    await updateTaskStatus(id, 'COMPLETED')
    const updated = await getDashboard()
    setData(updated)
  }

  if (loading) {
    return <p>Loading dashboard...</p>
  }

  if (error || !data) {
    return <p role="alert">{error || 'Dashboard unavailable'}</p>
  }

  return (
    <section className="dashboard">
      <header className="dashboard-heading">
        <h1>Dashboard</h1>
        <p>Welcome back, {user?.firstName}!</p>
        <p>Here is your business overview.</p>
        {isDemo && (
          <p role="status">
            Read-only demo — Explore NovaCRM with sample data.
          </p>
        )}
      </header>

      <div className="stats-grid">
        <StatCard
          title="Total Contacts"
          value={String(data.totalContacts)}
          change="Registered contacts"
          icon={Users}
        />

        <StatCard
          title="Companies"
          value={String(data.totalCompanies)}
          change="Registered companies"
          icon={Building2}
        />

        <StatCard
          title="Open Deals"
          value={String(data.openDeals)}
          change={`${data.totalOpportunities} total opportunities`}
          icon={BriefcaseBusiness}
        />

        <StatCard
          title="Won Revenue"
          value={formatMoney(data.wonRevenue)}
          change={`${data.wonDeals} won ${data.wonDeals === 1 ? "deal" : "deals"}`}
          icon={DollarSign}
        />
      </div>

      <div className="charts-grid">
        <RevenueChart
          wonRevenue={data.wonRevenue}
          pipelineValue={data.pipelineValue}
        />

        <PipelineChart pipeline={data.pipeline} />
      </div>

      <div className="dashboard-bottom-grid">
        <RecentActivities
          activities={data.recentActivities}
        />

        <UpcomingTasks
          tasks={data.upcomingTasks}
          completed={data.completedTasks}
          total={data.totalTasks}
          onComplete={completeTask}
        />
      </div>
    </section>
  )
}
