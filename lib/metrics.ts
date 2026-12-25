import { aggregate, type DataRow } from './dataset'

/** Business metrics derived from the sample sales dataset. */
export function getSalesMetrics(rows: DataRow[]) {
  const revenueByMonth = aggregate(rows, 'Month', 'Revenue')
  const spendByMonth = aggregate(rows, 'Month', 'Marketing Spend')
  const ordersByMonth = aggregate(rows, 'Month', 'Orders')
  const customersByMonth = aggregate(rows, 'Month', 'New Customers')

  const monthly = revenueByMonth.map((entry, index) => ({
    month: entry.label,
    revenue: entry.value,
    spend: spendByMonth[index]?.value ?? 0,
    orders: ordersByMonth[index]?.value ?? 0,
  }))

  const byRegion = aggregate(rows, 'Region', 'Revenue')
    .sort((a, b) => b.value - a.value)
    .map((r) => ({ region: r.label, revenue: r.value }))

  const byProduct = aggregate(rows, 'Product', 'Revenue').sort(
    (a, b) => b.value - a.value,
  )

  const sum = (list: { value: number }[]) => list.reduce((a, b) => a + b.value, 0)
  const last = (list: { value: number }[]) => list.at(-1)?.value ?? 0
  const prev = (list: { value: number }[]) => list.at(-2)?.value ?? 0
  const change = (current: number, previous: number) =>
    previous === 0 ? 0 : ((current - previous) / previous) * 100

  const totalRevenue = sum(revenueByMonth)
  const totalSpend = sum(spendByMonth)

  const bestMonth = monthly.reduce((best, m) => (m.revenue > best.revenue ? m : best))

  return {
    monthly,
    byRegion,
    byProduct,
    kpis: [
      {
        label: 'Total revenue',
        value: totalRevenue,
        format: 'currency' as const,
        change: change(last(revenueByMonth), prev(revenueByMonth)),
      },
      {
        label: 'Orders',
        value: sum(ordersByMonth),
        format: 'number' as const,
        change: change(last(ordersByMonth), prev(ordersByMonth)),
      },
      {
        label: 'New customers',
        value: sum(customersByMonth),
        format: 'number' as const,
        change: change(last(customersByMonth), prev(customersByMonth)),
      },
      {
        label: 'Return on ad spend',
        value: totalRevenue / totalSpend,
        format: 'ratio' as const,
        change: change(
          last(revenueByMonth) / last(spendByMonth),
          prev(revenueByMonth) / prev(spendByMonth),
        ),
      },
    ],
    insights: {
      topRegion: byRegion[0],
      topRegionShare: (byRegion[0].revenue / totalRevenue) * 100,
      weakestRegion: byRegion.at(-1)!,
      bestMonth,
      yearGrowth: change(last(revenueByMonth), revenueByMonth[0]?.value ?? 0),
      topProduct: byProduct[0],
    },
  }
}

export type SalesMetrics = ReturnType<typeof getSalesMetrics>
