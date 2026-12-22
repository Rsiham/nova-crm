import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string
  change: string
  icon: LucideIcon
}

export default function StatCard({
  title,
  value,
  change,
  icon: Icon,
}: StatCardProps) {
  return (
    <article className="stat-card">
      <div className="stat-header">
        <span>{title}</span>
        <div className="stat-icon">
          <Icon size={22} />
        </div>
      </div>

      <h2>{value}</h2>
      <span className="stat-change">{change}</span>
    </article>
  )
}
