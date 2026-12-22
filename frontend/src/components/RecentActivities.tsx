import { UserPlus, Briefcase, CircleCheck, Building2 } from 'lucide-react'

const activities = [
  {
    icon: UserPlus,
    title: 'New contact added',
    description: 'Emma Wilson',
    time: '10 min ago',
  },
  {
    icon: Briefcase,
    title: 'New deal created',
    description: 'Acme Solutions',
    time: '1 hour ago',
  },
  {
    icon: CircleCheck,
    title: 'Deal successfully closed',
    description: 'TechNova',
    time: '2 hours ago',
  },
  {
    icon: Building2,
    title: 'Company registered',
    description: 'Studio North',
    time: '3 hours ago',
  },
]

export default function RecentActivities() {
  return (
    <section className="dashboard-panel">
      <h2>Recent Activities</h2>
      <p className="panel-subtitle">Latest business updates</p>

      <div className="activity-list">
        {activities.map((activity) => {
          const Icon = activity.icon

          return (
            <div className="activity-row" key={activity.title}>
              <div className="activity-icon">
                <Icon size={18} />
              </div>

              <div className="activity-info">
                <strong>{activity.title}</strong>
                <span>{activity.description}</span>
              </div>

              <span className="activity-time">
                {activity.time}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
