import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { formatCompact, formatCurrency } from '@/lib/dataset'
import type { SalesMetrics } from '@/lib/metrics'
import { cn } from '@/lib/utils'

function formatValue(value: number, format: 'currency' | 'number' | 'ratio') {
  if (format === 'currency') return formatCurrency(value)
  if (format === 'ratio') return `${value.toFixed(2)}x`
  return formatCompact(value)
}

export function KpiCards({ kpis }: { kpis: SalesMetrics['kpis'] }) {
  return (
    <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi) => {
        const isUp = kpi.change >= 0
        return (
          <article key={kpi.label} className="flex flex-col gap-3 rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">{kpi.label}</p>
            <p className="font-mono text-2xl font-semibold tracking-tight text-card-foreground">
              {formatValue(kpi.value, kpi.format)}
            </p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium',
                  isUp ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive',
                )}
              >
                {isUp ? (
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="size-3" aria-hidden="true" />
                )}
                {Math.abs(kpi.change).toFixed(1)}%
              </span>
              vs. last month
            </p>
          </article>
        )
      })}
    </section>
  )
}
