'use client'

import { FileSpreadsheet, Sheet, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDatasets } from '@/components/dataset-provider'
import { cn } from '@/lib/utils'

const sourceLabels = { sample: 'Sample', csv: 'CSV', excel: 'Excel' }

export function DatasetList() {
  const { datasets, activeDataset, setActiveId, removeDataset } = useDatasets()

  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h3 className="font-semibold text-card-foreground">Your datasets</h3>
        <p className="text-sm text-muted-foreground">Select a dataset to analyze it everywhere in DataPilot.</p>
      </div>
      <ul className="flex flex-col gap-2">
        {datasets.map((dataset) => {
          const isActive = dataset.id === activeDataset.id
          const Icon = dataset.source === 'csv' ? FileSpreadsheet : Sheet
          return (
            <li
              key={dataset.id}
              className={cn(
                'flex items-center gap-3 rounded-lg border p-3 transition-colors',
                isActive ? 'border-primary bg-accent' : 'hover:bg-muted/50',
              )}
            >
              <button
                type="button"
                onClick={() => setActiveId(dataset.id)}
                aria-pressed={isActive}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium text-card-foreground">{dataset.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {sourceLabels[dataset.source]} · {dataset.rows.length.toLocaleString()} rows · {dataset.columns.length} columns
                  </span>
                </span>
              </button>
              {isActive && (
                <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                  Active
                </span>
              )}
              {dataset.source !== 'sample' && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeDataset(dataset.id)}
                  aria-label={`Remove ${dataset.name}`}
                >
                  <Trash2 />
                </Button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
