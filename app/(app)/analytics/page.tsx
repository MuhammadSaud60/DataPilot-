import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { ChartBuilder } from '@/components/analytics/chart-builder'

export const metadata: Metadata = { title: 'Analytics' }

export default function AnalyticsPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Analytics"
        description="Build interactive charts from any dataset. Pick a chart, a grouping, and a measure."
      />
      <ChartBuilder />
    </div>
  )
}
