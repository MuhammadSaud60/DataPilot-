'use client'

import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts'
import { AreaChart as AreaIcon, BarChart3, LineChart as LineIcon, PieChart as PieIcon } from 'lucide-react'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { useDatasets } from '@/components/dataset-provider'
import { aggregate, formatCompact, type AggregateMethod } from '@/lib/dataset'
import { cn } from '@/lib/utils'

const chartTypes = [
  { id: 'bar', label: 'Bar', icon: BarChart3 },
  { id: 'line', label: 'Line', icon: LineIcon },
  { id: 'area', label: 'Area', icon: AreaIcon },
  { id: 'pie', label: 'Pie', icon: PieIcon },
] as const

type ChartType = (typeof chartTypes)[number]['id']

const pieColors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

const selectClass =
  'h-9 w-full rounded-lg border bg-background px-2 text-sm text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/30'

export function ChartBuilder() {
  const { activeDataset } = useDatasets()
  const textColumns = activeDataset.columns.filter((c) => c.type === 'text')
  const numberColumns = activeDataset.columns.filter((c) => c.type === 'number')

  const [chartType, setChartType] = useState<ChartType>('bar')
  const [method, setMethod] = useState<AggregateMethod>('sum')
  const [groupByChoice, setGroupBy] = useState('')
  const [valueChoice, setValueKey] = useState('')

  // Fall back to the first valid column when the active dataset changes.
  const groupBy = textColumns.some((c) => c.name === groupByChoice)
    ? groupByChoice
    : (textColumns[0]?.name ?? '')
  const valueKey = numberColumns.some((c) => c.name === valueChoice)
    ? valueChoice
    : (numberColumns[0]?.name ?? '')

  if (!groupBy || !valueKey) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
        This dataset needs at least one text column and one number column to build a chart.
      </div>
    )
  }

  const data = aggregate(activeDataset.rows, groupBy, valueKey, method).slice(0, 24)
  const valueLabel = method === 'count' ? 'Count' : `${method === 'sum' ? 'Total' : 'Average'} ${valueKey}`
  const chartConfig = { value: { label: valueLabel, color: 'var(--chart-1)' } } satisfies ChartConfig

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
      <aside className="flex flex-col gap-5 rounded-xl border bg-card p-5" aria-label="Chart settings">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium text-card-foreground">Chart type</legend>
          <div className="grid grid-cols-4 gap-2 lg:grid-cols-2">
            {chartTypes.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setChartType(id)}
                aria-pressed={chartType === id}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-lg border p-2.5 text-xs font-medium transition-colors',
                  chartType === id
                    ? 'border-primary bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-muted',
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="flex flex-col gap-2 text-sm font-medium text-card-foreground">
          Group by
          <select value={groupBy} onChange={(e) => setGroupBy(e.target.value)} className={selectClass}>
            {textColumns.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-card-foreground">
          Measure
          <select value={valueKey} onChange={(e) => setValueKey(e.target.value)} className={selectClass}>
            {numberColumns.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-card-foreground">
          Calculation
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as AggregateMethod)}
            className={selectClass}
          >
            <option value="sum">Sum</option>
            <option value="average">Average</option>
            <option value="count">Count rows</option>
          </select>
        </label>
      </aside>

      <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 lg:col-span-3">
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold text-card-foreground">
            {valueLabel} by {groupBy}
          </h3>
          <p className="text-sm text-muted-foreground">
            {activeDataset.name} · {data.length} groups
          </p>
        </div>

        <ChartContainer config={chartConfig} className="aspect-auto h-96 w-full">
          {chartType === 'pie' ? (
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey="label" />} />
              <Pie data={data} dataKey="value" nameKey="label" innerRadius="45%" strokeWidth={2}>
                {data.map((entry, index) => (
                  <Cell key={entry.label} fill={pieColors[index % pieColors.length]} />
                ))}
              </Pie>
            </PieChart>
          ) : chartType === 'line' ? (
            <LineChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={formatCompact} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line dataKey="value" stroke="var(--color-value)" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          ) : chartType === 'area' ? (
            <AreaChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={formatCompact} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                dataKey="value"
                stroke="var(--color-value)"
                fill="var(--color-value)"
                fillOpacity={0.15}
                strokeWidth={2}
              />
            </AreaChart>
          ) : (
            <BarChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={formatCompact} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Bar dataKey="value" fill="var(--color-value)" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ChartContainer>
      </section>
    </div>
  )
}
