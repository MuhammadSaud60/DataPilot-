import { Cloud, Database, Server, Table2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

const connectors = [
  { name: 'PostgreSQL', description: 'Query tables and views', icon: Database },
  { name: 'MySQL', description: 'Sync production databases', icon: Server },
  { name: 'Google Sheets', description: 'Live spreadsheet sync', icon: Table2 },
  { name: 'Snowflake', description: 'Connect your warehouse', icon: Cloud },
]

export function Connectors() {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h3 className="font-semibold text-card-foreground">Database connectors</h3>
        <p className="text-sm text-muted-foreground">Connect a live source to keep your analysis up to date.</p>
      </div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {connectors.map(({ name, description, icon: Icon }) => (
          <li key={name} className="flex items-center gap-3 rounded-lg border p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-medium text-card-foreground">{name}</span>
              <span className="truncate text-xs text-muted-foreground">{description}</span>
            </span>
            <Button variant="outline" size="sm" disabled>
              Soon
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
