import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

import type { PipelineStageStats } from '../types/dashboard'

const labels = {
  NEW: 'New',
  QUALIFIED: 'Qualified',
  PROPOSAL: 'Proposal',
  NEGOTIATION: 'Negotiation',
  WON: 'Won',
  LOST: 'Lost',
}

const colors = {
  NEW: '#94a3b8',
  QUALIFIED: '#3b82f6',
  PROPOSAL: '#6955ce',
  NEGOTIATION: '#f59e0b',
  WON: '#16a34a',
  LOST: '#ef4444',
}

export default function PipelineChart({
  pipeline,
}: {
  pipeline: PipelineStageStats[]
}) {
  const data = pipeline.map((item) => ({
    stage: labels[item.stage],
    count: item.count,
    color: colors[item.stage],
  }))

  return (
    <article className="chart-card">
      <h2>Sales Pipeline</h2>
      <p>Deals by stage</p>

      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical">
          <XAxis type="number" allowDecimals={false} />
          <YAxis type="category" dataKey="stage" width={100} />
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
