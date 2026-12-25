import { createDataset, type Dataset } from './dataset'

const months = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

const regions = [
  { name: 'North America', weight: 1.35 },
  { name: 'Europe', weight: 1.05 },
  { name: 'Asia Pacific', weight: 0.85 },
  { name: 'Latin America', weight: 0.45 },
]

const products = ['Analytics Pro', 'Team Plan', 'Starter', 'Enterprise']

/** Deterministic sample sales data so the app looks the same on every load. */
function buildSampleRows() {
  const rows: Record<string, unknown>[] = []

  months.forEach((month, monthIndex) => {
    const growth = 1 + monthIndex * 0.045
    const seasonality = 1 + Math.sin((monthIndex / 12) * Math.PI * 2) * 0.08

    regions.forEach((region, regionIndex) => {
      const base = 38_000 * region.weight * growth * seasonality
      const variance = ((monthIndex * 7 + regionIndex * 13) % 9) * 900
      const revenue = Math.round(base + variance)
      const orders = Math.round(revenue / (118 + regionIndex * 6))

      rows.push({
        Month: month,
        Region: region.name,
        Product: products[(monthIndex + regionIndex) % products.length],
        Revenue: revenue,
        Orders: orders,
        'New Customers': Math.round(orders * 0.32),
        'Marketing Spend': Math.round(revenue * (0.14 + regionIndex * 0.01)),
      })
    })
  })

  return rows
}

export function getSampleDataset(): Dataset {
  return {
    ...createDataset('Sales Performance 2026', 'sample', buildSampleRows()),
    id: 'sample-sales',
    addedAt: '2026-12-01T09:00:00.000Z',
  }
}
