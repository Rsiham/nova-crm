import RecentActivities from "../components/RecentActivities"
import UpcomingTasks from "../components/UpcomingTasks"
import RevenueChart from '../components/RevenueChart'
import PipelineChart from '../components/PipelineChart'
import {
  Users,
  Building2,
  BriefcaseBusiness,
  DollarSign,
} from 'lucide-react'

import StatCard from '../components/StatCard'
import './Dashboard.css'

export default function Dashboard() {
  return (
    <section className="dashboard">
      <header className="dashboard-heading">
        <h1>Dashboard</h1>
        <p>Welcome back, Siham!</p>
        <p>Here is your business overview.</p>
      </header>

      <div className="stats-grid">
        <StatCard
          title="Total Contacts"
          value="248"
          change="+12% this month"
          icon={Users}
        />

        <StatCard
          title="Companies"
          value="56"
          change="+8% this month"
          icon={Building2}
        />

        <StatCard
          title="Open Deals"
          value="32"
          change="+5% this month"
          icon={BriefcaseBusiness}
        />

        <StatCard
          title="Total Revenue"
          value="$84,500"
          change="+18% this month"
          icon={DollarSign}
        />
      </div>
      <div className="charts-grid">
        <RevenueChart />
        <PipelineChart />
      </div>

      <div className="dashboard-bottom-grid">
        <RecentActivities />
        <UpcomingTasks />
      </div>

      <p className="demo-notice">Demo data</p>
    </section>
  )
}
