import type { Metadata } from 'next'
import Link from 'next/link'
import { Sparkles, Upload } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { KpiCards } from '@/components/dashboard/kpi-cards'
import { RevenueTrendChart } from '@/components/dashboard/revenue-trend-chart'
import { RegionChart } from '@/components/dashboard/region-chart'
import { AiInsights } from '@/components/dashboard/ai-insights'
import { TopProducts } from '@/components/dashboard/top-products'
import { buttonVariants } from '@/components/ui/button'
import { getSampleDataset } from '@/lib/sample-data'
import { getSalesMetrics } from '@/lib/metrics'

export const metadata: Metadata = { title: 'Dashboard' }

export default function DashboardPage() {
  const metrics = getSalesMetrics(getSampleDataset().rows)

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Good morning, Alex"
        description="Here is how your business performed in 2026, based on Sales Performance 2026."
        actions={
          <>
            <Link href="/data-sources" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
              <Upload aria-hidden="true" />
              Upload data
            </Link>
            <Link href="/assistant" className={buttonVariants({ size: 'lg' })}>
              <Sparkles aria-hidden="true" />
              Ask DataPilot
            </Link>
          </>
        }
      />

      <KpiCards kpis={metrics.kpis} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RevenueTrendChart data={metrics.monthly} />
        </div>
        <AiInsights insights={metrics.insights} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RegionChart data={metrics.byRegion} />
        <TopProducts products={metrics.byProduct} />
      </div>
    </div>
  )
}
