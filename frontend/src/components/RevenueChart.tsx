import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

interface RevenueChartProps {
  wonRevenue: number
  pipelineValue: number
}

export default function RevenueChart({
  wonRevenue,
  pipelineValue,
}: RevenueChartProps) {
  const data = [
    {
      name: 'Won deals',
      amount: wonRevenue,
      color: '#16a34a',
    },
    {
      name: 'Open pipeline',
      amount: pipelineValue,
      color: '#6955ce',
    },
  ]

  return (
    <article className="chart-card">
      <h2>Sales Value</h2>
      <p>Current opportunity value (CAD)</p>

      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" />
          <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
          <Tooltip />

          <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
            {data.map((item) => (
              <Cell key={item.name} fill={item.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </article>
  )
}
