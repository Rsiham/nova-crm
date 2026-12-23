import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

import type { Distribution } from '../types/analytics'

interface DistributionChartProps {
  title: string
  subtitle: string
  data: Distribution[]
}

const colors = [
  '#6955ce',
  '#3b82f6',
  '#16a34a',
  '#f59e0b',
  '#ef4444',
  '#14b8a6',
]

const statusColors: Record<string, string> = {
  LEAD: '#94a3b8',
  PROSPECT: '#3b82f6',
  CUSTOMER: '#16a34a',
  OPEN: '#6955ce',
  WON: '#16a34a',
  LOST: '#ef4444',
  PENDING: '#f59e0b',
  IN_PROGRESS: '#3b82f6',
  COMPLETED: '#16a34a',
  CANCELLED: '#94a3b8',
}

export default function DistributionChart({
  title,
  subtitle,
  data,
}: DistributionChartProps) {
  const total = data.reduce(
    (sum, item) => sum + item.count,
    0
  )

  const chartData = data
    .filter((item) => item.count > 0)
    .map((item, index) => ({
      ...item,
      name: item.label.replace(/_/g, ' '),
      color: statusColors[item.label] ||
        colors[index % colors.length],
    }))

  return (
    <article className="chart-card">
      <h2>{title}</h2>
      <p>{subtitle}</p>

      {total === 0 ? (
        <div className="analytics-empty">
          No data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="count"
              nameKey="name"
              innerRadius={60}
              outerRadius={95}
              paddingAngle={2}
            >
              {chartData.map((item) => (
                <Cell
                  key={item.label}
                  fill={item.color}
                />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </article>
  )
}
