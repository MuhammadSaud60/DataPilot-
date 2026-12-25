'use client'

import { useState } from 'react'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { formatCompact } from '@/lib/dataset'
import type { SalesMetrics } from '@/lib/metrics'
import { cn } from '@/lib/utils'

const chartConfig = {
  revenue: { label: 'Revenue', color: 'var(--chart-1)' },
  spend: { label: 'Marketing spend', color: 'var(--chart-3)' },
} satisfies ChartConfig

const ranges = [
  { label: '3M', months: 3 },
  { label: '6M', months: 6 },
  { label: '12M', months: 12 },
]

export function RevenueTrendChart({ data }: { data: SalesMetrics['monthly'] }) {
  const [range, setRange] = useState(12)
  const visible = data.slice(-range)

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold text-card-foreground">Revenue trend</h3>
          <p className="text-sm text-muted-foreground">Monthly revenue against marketing spend</p>
        </div>
        <div className="flex rounded-lg border bg-muted p-0.5" role="group" aria-label="Date range">
          {ranges.map((r) => (
            <button
              key={r.label}
              type="button"
              onClick={() => setRange(r.months)}
              aria-pressed={range === r.months}
              className={cn(
                'rounded-md px-3 py-1 text-xs font-medium transition-colors',
                range === r.months
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
        <AreaChart data={visible} margin={{ left: 4, right: 8, top: 8 }}>
          <defs>
            <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.25} />
              <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            tickFormatter={(v: number) => `$${formatCompact(v)}`}
          />
          <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
          <Area
            dataKey="spend"
            type="monotone"
            stroke="var(--color-spend)"
            fill="transparent"
            strokeWidth={2}
            strokeDasharray="4 4"
          />
          <Area
            dataKey="revenue"
            type="monotone"
            stroke="var(--color-revenue)"
            fill="url(#fillRevenue)"
            strokeWidth={2}
          />
          <ChartLegend content={<ChartLegendContent />} />
        </AreaChart>
      </ChartContainer>
    </section>
  )
}
