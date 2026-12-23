import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import type { MonthlyForecast } from '../types/analytics'

const money = (value: number) =>
  new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
  }).format(value)

export default function SalesForecastChart({
  forecast,
}: {
  forecast: MonthlyForecast[]
}) {
  const total = forecast.reduce(
    (sum, item) => sum + item.amount,
    0
  )

  const data = forecast.map((item) => ({
    ...item,
    label: new Date(
      `${item.month}-01T12:00:00`
    ).toLocaleDateString('en-CA', {
      month: 'short',
      year: 'numeric',
    }),
  }))

  return (
    <article className="chart-card forecast-card">
      <h2>Sales Forecast</h2>
      <p>Expected closing value for the next six full months</p>

      <div className="forecast-total">
        <span>Expected opportunity value</span>
        <strong>{money(total)}</strong>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis dataKey="label" />

          <YAxis
            tickFormatter={(value) => `$${value / 1000}k`}
          />

          <Tooltip />

          <Bar
            dataKey="amount"
            name="Expected value (CAD)"
            fill="#6955ce"
            radius={[6, 6, 0, 0]}
            maxBarSize={70}
          />
        </BarChart>
      </ResponsiveContainer>

      <p className="analytics-note">
        Open opportunities only. Amounts are not guaranteed revenue.
      </p>
    </article>
  )
}
