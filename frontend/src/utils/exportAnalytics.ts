import type { AnalyticsData } from '../types/analytics'

function escapeCsv(value: string | number): string {
  let text = String(value)

  if (
    typeof value === 'string' &&
    /^[\s]*[=+\-@]/.test(text)
  ) {
    text = "'" + text
  }

  return '"' + text.replace(/"/g, '""') + '"'
}

export function exportAnalytics(data: AnalyticsData) {
  const rows: (string | number)[][] = [
    ['NovaCRM Analytics Report'],
    ['Generated at', new Date().toISOString()],
    [],
    ['Metric', 'Value', 'Unit'],
    ['Win Rate', data.winRate, '%'],
    ['Average Won Deal', data.averageWonDeal, 'CAD'],
    ['Customer Rate', data.customerRate, '%'],
    ['Task Completion Rate', data.taskCompletionRate, '%'],
    ['Total Contacts', data.totalContacts, 'Count'],
    ['Total Companies', data.totalCompanies, 'Count'],
    ['Total Opportunities', data.totalOpportunities, 'Count'],
    ['Won Revenue', data.totalWonRevenue, 'CAD'],
    ['Open Pipeline', data.openPipelineValue, 'CAD'],
    [],
  ]

  const distributions = [
    ['Contact Distribution', data.contactDistribution],
    ['Deal Distribution', data.dealDistribution],
    ['Industry Distribution', data.industryDistribution],
    ['Task Distribution', data.taskDistribution],
  ] as const

  for (const [title, items] of distributions) {
    rows.push([title])
    rows.push(['Category', 'Count'])

    for (const item of items) {
      rows.push([item.label, item.count])
    }

    rows.push([])
  }

  rows.push(['Sales Forecast'])
  rows.push(['Month', 'Amount CAD', 'Opportunities'])

  for (const item of data.salesForecast) {
    rows.push([item.month, item.amount, item.count])
  }

  const csv = rows
    .map((row) => row.map(escapeCsv).join(','))
    .join('\r\n')

  const blob = new Blob(
    ['\uFEFF', csv],
    { type: 'text/csv;charset=utf-8' }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download =
    `novacrm-analytics-${new Date().toISOString().slice(0, 10)}.csv`

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
