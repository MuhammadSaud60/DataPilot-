'use client'

import { useState } from 'react'
import { Download, FileText, LoaderCircle, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDatasets } from '@/components/dataset-provider'
import { describeDataset } from '@/lib/dataset'
import { reportTypes, sampleReports, type Report } from '@/lib/reports'
import { cn } from '@/lib/utils'

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

function downloadReport(report: Report) {
  const blob = new Blob([`${report.title}\n${report.dataset}\n\n${report.content}`], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${report.title.toLowerCase().replace(/\s+/g, '-')}.txt`
  link.click()
  URL.revokeObjectURL(url)
}

export function ReportsWorkspace() {
  const { activeDataset } = useDatasets()
  const [reports, setReports] = useState<Report[]>(sampleReports)
  const [selectedId, setSelectedId] = useState(sampleReports[0].id)
  const [typeId, setTypeId] = useState<string>(reportTypes[0].id)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selected = reports.find((r) => r.id === selectedId) ?? reports[0]

  async function generate() {
    setIsGenerating(true)
    setError(null)
    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: typeId, datasetContext: describeDataset(activeDataset) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      const report: Report = {
        id: crypto.randomUUID(),
        title: reportTypes.find((t) => t.id === typeId)!.title,
        dataset: activeDataset.name,
        createdAt: new Date().toISOString(),
        content: data.text,
      }
      setReports((current) => [report, ...current])
      setSelectedId(report.id)
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Report generation failed.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-card-foreground">Generate a report</h3>
            <p className="text-sm text-muted-foreground">
              Using <span className="font-medium text-card-foreground">{activeDataset.name}</span>
            </p>
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="sr-only">Report type</legend>
            {reportTypes.map((type) => (
              <label
                key={type.id}
                className={cn(
                  'flex cursor-pointer gap-3 rounded-lg border p-3 transition-colors',
                  typeId === type.id ? 'border-primary bg-accent' : 'hover:bg-muted/50',
                )}
              >
                <input
                  type="radio"
                  name="report-type"
                  value={type.id}
                  checked={typeId === type.id}
                  onChange={() => setTypeId(type.id)}
                  className="mt-0.5 accent-primary"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-card-foreground">{type.title}</span>
                  <span className="text-xs text-muted-foreground">{type.description}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <Button size="lg" onClick={generate} disabled={isGenerating}>
            {isGenerating ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
            {isGenerating ? 'Writing report...' : 'Generate with AI'}
          </Button>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        </section>

        <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
          <h3 className="font-semibold text-card-foreground">Recent reports</h3>
          <ul className="flex flex-col gap-1">
            {reports.map((report) => (
              <li key={report.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(report.id)}
                  aria-current={report.id === selected.id}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg p-2.5 text-left transition-colors',
                    report.id === selected.id ? 'bg-accent' : 'hover:bg-muted',
                  )}
                >
                  <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium text-card-foreground">{report.title}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {report.dataset} · {dateFormat.format(new Date(report.createdAt))}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <article className="flex flex-col gap-6 rounded-xl border bg-card p-6 lg:col-span-2 md:p-8">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-6">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium tracking-wide text-primary uppercase">Report</p>
            <h3 className="text-xl font-semibold text-card-foreground">{selected.title}</h3>
            <p className="text-sm text-muted-foreground">
              {selected.dataset} · {dateFormat.format(new Date(selected.createdAt))}
            </p>
          </div>
          <Button variant="outline" size="lg" onClick={() => downloadReport(selected)}>
            <Download aria-hidden="true" />
            Download
          </Button>
        </header>
        <div className="max-w-2xl text-sm leading-relaxed whitespace-pre-wrap text-card-foreground">
          {selected.content}
        </div>
      </article>
    </div>
  )
}
