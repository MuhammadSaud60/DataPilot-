import { formatCurrency } from '@/lib/dataset'
import type { SalesMetrics } from '@/lib/metrics'

export function TopProducts({ products }: { products: SalesMetrics['byProduct'] }) {
  const max = products[0]?.value ?? 1

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h3 className="font-semibold text-card-foreground">Top products</h3>
        <p className="text-sm text-muted-foreground">Revenue by plan</p>
      </div>
      <ul className="flex flex-col gap-4">
        {products.map((product) => (
          <li key={product.label} className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-card-foreground">{product.label}</span>
              <span className="font-mono text-muted-foreground">{formatCurrency(product.value)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${(product.value / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
