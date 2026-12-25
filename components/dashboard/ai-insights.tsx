import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'
import { formatCurrency } from '@/lib/dataset'
import type { SalesMetrics } from '@/lib/metrics'

export function AiInsights({ insights }: { insights: SalesMetrics['insights'] }) {
  const items = [
    {
      title: `${insights.topRegion.region} leads revenue`,
      body: `It generated ${insights.topRegionShare.toFixed(0)}% of total revenue (${formatCurrency(insights.topRegion.revenue)}).`,
      prompt: `Why is ${insights.topRegion.region} outperforming other regions?`,
    },
    {
      title: `Revenue grew ${insights.yearGrowth.toFixed(0)}% this year`,
      body: `${insights.bestMonth.month} was the strongest month at ${formatCurrency(insights.bestMonth.revenue)}.`,
      prompt: 'What drove revenue growth across the year?',
    },
    {
      title: `${insights.weakestRegion.region} has room to grow`,
      body: `It is the smallest region at ${formatCurrency(insights.weakestRegion.revenue)} in revenue.`,
      prompt: `How can we grow revenue in ${insights.weakestRegion.region}?`,
    },
  ]

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Sparkles className="size-4" aria-hidden="true" />
        </span>
        <h3 className="font-semibold text-card-foreground">AI insights</h3>
      </div>

      <ul className="flex flex-col divide-y">
        {items.map((item) => (
          <li key={item.title} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
            <p className="text-sm font-medium text-card-foreground">{item.title}</p>
            <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            <Link
              href={`/assistant?q=${encodeURIComponent(item.prompt)}`}
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Ask a follow-up
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
