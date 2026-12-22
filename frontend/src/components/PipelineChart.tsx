import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

const data = [
  { stage: 'New leads', count: 14, color: '#6955ce' },
  { stage: 'Qualified', count: 10, color: '#3b82f6' },
  { stage: 'Proposal', count: 8, color: '#eab308' },
  { stage: 'Won', count: 6, color: '#16a34a' },
]

export default function PipelineChart() {
  return (
    <article className="chart-card">
      <h2>Sales Pipeline</h2>
      <p>Deals by stage</p>

      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical">
          <XAxis type="number" allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="stage"
            width={90}
          />
          <Tooltip />

          <Bar dataKey="count" radius={[0, 6, 6, 0]}>
            {data.map((item) => (
              <Cell key={item.stage} fill={item.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </article>
  )
}
