'use client'

import { Hash, Type } from 'lucide-react'
import { useDatasets } from '@/components/dataset-provider'

const PREVIEW_ROWS = 10

export function DatasetPreview() {
  const { activeDataset } = useDatasets()
  const { columns, rows } = activeDataset

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold text-card-foreground">Preview: {activeDataset.name}</h3>
          <p className="text-sm text-muted-foreground">
            Showing {Math.min(PREVIEW_ROWS, rows.length)} of {rows.length.toLocaleString()} rows
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              {columns.map((column) => (
                <th key={column.name} scope="col" className="px-3 py-2.5 font-medium whitespace-nowrap">
                  <span className="flex items-center gap-1.5">
                    {column.type === 'number' ? (
                      <Hash className="size-3.5" aria-label="Number column" />
                    ) : (
                      <Type className="size-3.5" aria-label="Text column" />
                    )}
                    {column.name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.slice(0, PREVIEW_ROWS).map((row, index) => (
              <tr key={index} className="hover:bg-muted/40">
                {columns.map((column) => (
                  <td
                    key={column.name}
                    className={
                      column.type === 'number'
                        ? 'px-3 py-2 text-right font-mono whitespace-nowrap text-card-foreground'
                        : 'px-3 py-2 whitespace-nowrap text-card-foreground'
                    }
                  >
                    {typeof row[column.name] === 'number'
                      ? (row[column.name] as number).toLocaleString()
                      : (row[column.name] ?? '—')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
