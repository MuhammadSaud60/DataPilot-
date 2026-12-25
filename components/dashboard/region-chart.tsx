'use client'

import { Bar, BarChart, XAxis, YAxis } from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { SalesMetrics } from '@/lib/metrics'

const chartConfig = {
  revenue: { label: 'Revenue', color: 'var(--chart-1)' },
} satisfies ChartConfig

export function RegionChart({ data }: { data: SalesMetrics['byRegion'] }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h3 className="font-semibold text-card-foreground">Revenue by region</h3>
        <p className="text-sm text-muted-foreground">Full year, all products</p>
      </div>
      <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 12 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="region"
            tickLine={false}
            axisLine={false}
            width={96}
            tick={{ fontSize: 12 }}
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel={false} />} />
          <Bar dataKey="revenue" fill="var(--color-revenue)" radius={6} barSize={28} />
        </BarChart>
      </ChartContainer>
    </section>
  )
}
