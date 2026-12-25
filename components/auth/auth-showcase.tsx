import { Sparkles } from 'lucide-react'

const bars = [38, 52, 45, 61, 58, 72, 69, 84]

/** Decorative product preview shown beside the login and signup forms. */
export function AuthShowcase() {
  return (
    <aside className="hidden flex-col justify-between gap-10 bg-primary p-10 text-primary-foreground lg:flex">
      <div className="flex max-w-md flex-col gap-3">
        <h2 className="text-3xl font-semibold tracking-tight text-balance">
          Ask your data anything. Get answers in seconds.
        </h2>
        <p className="leading-relaxed text-primary-foreground/80">
          Connect spreadsheets and databases, then let DataPilot find the trends, build the charts, and write the report.
        </p>
      </div>

      <div className="flex max-w-md flex-col gap-4 rounded-2xl bg-card p-5 text-card-foreground shadow-2xl" aria-hidden="true">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Revenue, last 8 months</p>
          <p className="font-mono text-sm text-success">+21.4%</p>
        </div>
        <div className="flex h-32 items-end gap-2">
          {bars.map((height, i) => (
            <div
              key={i}
              className={i === bars.length - 1 ? 'flex-1 rounded-t-md bg-primary' : 'flex-1 rounded-t-md bg-chart-4'}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
        <div className="flex gap-3 rounded-xl bg-muted p-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-3.5" />
          </span>
          <p className="text-sm leading-relaxed">
            August was your best month. Growth came mostly from North America, up 14% on July.
          </p>
        </div>
      </div>

      <p className="text-sm text-primary-foreground/70">Trusted by analysts at 2,000+ growing teams.</p>
    </aside>
  )
}
