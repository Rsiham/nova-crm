import {
  UserPlus,
  Briefcase,
  Building2,
  ListChecks,
} from 'lucide-react'

import type { RecentActivity } from '../types/dashboard'

const icons = {
  CONTACT: UserPlus,
  COMPANY: Building2,
  OPPORTUNITY: Briefcase,
  TASK: ListChecks,
}

const labels = {
  CONTACT: 'New contact added',
  COMPANY: 'Company registered',
  OPPORTUNITY: 'New deal created',
  TASK: 'Task created',
}

export default function RecentActivities({
  activities,
}: {
  activities: RecentActivity[]
}) {
  return (
    <section className="dashboard-panel">
      <h2>Recent Activities</h2>
      <p className="panel-subtitle">Latest business records</p>

      {activities.length === 0 && (
        <p>No recent activities.</p>
      )}

      <div className="activity-list">
        {activities.map((activity) => {
          const Icon = icons[activity.type]

          return (
            <div
              className="activity-row"
              key={`${activity.type}-${activity.id}`}
            >
              <div className="activity-icon">
                <Icon size={18} />
              </div>

              <div className="activity-info">
                <strong>{labels[activity.type]}</strong>
                <span>{activity.title}</span>
              </div>

              <span className="activity-time">
                {new Date(activity.createdAt).toLocaleDateString('en-CA')}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
