import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

const data = [
  { month: 'Jan', revenue: 8000 },
  { month: 'Feb', revenue: 12000 },
  { month: 'Mar', revenue: 10500 },
  { month: 'Apr', revenue: 16000 },
  { month: 'May', revenue: 14000 },
  { month: 'Jun', revenue: 24000 },
]

export default function RevenueChart() {
  return (
    <article className="chart-card">
      <h2>Revenue Overview</h2>
      <p>Monthly revenue (CAD)</p>

      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data}>
          <defs>
            <linearGradient
              id="revenueGradient"
              x1="0" y1="0" x2="0" y2="1"
            >
              <stop offset="5%" stopColor="#6955ce" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6955ce" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" />
          <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
          <Tooltip />

          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#6955ce"
            strokeWidth={3}
            fill="url(#revenueGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </article>
  )
}
