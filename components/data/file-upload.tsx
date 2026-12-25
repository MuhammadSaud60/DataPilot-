'use client'

import { useId, useRef, useState } from 'react'
import { CircleAlert, FileSpreadsheet, LoaderCircle, UploadCloud } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDatasets } from '@/components/dataset-provider'
import { MAX_FILE_SIZE_MB, parseFile } from '@/lib/dataset'
import { cn } from '@/lib/utils'

export function FileUpload() {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const { addDataset } = useDatasets()
  const [isDragging, setIsDragging] = useState(false)
  const [isParsing, setIsParsing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastFile, setLastFile] = useState<string | null>(null)

  async function handleFile(file: File | undefined) {
    if (!file) return
    setError(null)
    setIsParsing(true)
    try {
      const dataset = await parseFile(file)
      addDataset(dataset)
      setLastFile(`${file.name} — ${dataset.rows.length.toLocaleString()} rows imported`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read this file.')
    } finally {
      setIsParsing(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <section className="flex flex-col gap-3">
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          handleFile(e.dataTransfer.files[0])
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed bg-card px-6 py-12 text-center transition-colors',
          isDragging ? 'border-primary bg-accent' : 'hover:border-primary/50 hover:bg-muted/50',
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
          {isParsing ? (
            <LoaderCircle className="size-6 animate-spin" aria-hidden="true" />
          ) : (
            <UploadCloud className="size-6" aria-hidden="true" />
          )}
        </span>
        <span className="flex flex-col gap-1">
          <span className="font-medium text-card-foreground">
            {isParsing ? 'Reading your file...' : 'Drop a CSV or Excel file here'}
          </span>
          <span className="text-sm text-muted-foreground">
            or click to browse — .csv, .xlsx, .xls up to {MAX_FILE_SIZE_MB} MB
          </span>
        </span>
        <span className={cn('pointer-events-none', isParsing && 'opacity-50')}>
          <Button variant="outline" size="lg" render={<span />} nativeButton={false}>
            <FileSpreadsheet aria-hidden="true" />
            Choose file
          </Button>
        </span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept=".csv,.xlsx,.xls"
          className="sr-only"
          disabled={isParsing}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </label>

      <div aria-live="polite">
        {error && (
          <p className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
        {!error && lastFile && (
          <p className="rounded-lg bg-success/10 px-3 py-2 text-sm text-success">{lastFile}</p>
        )}
      </div>
    </section>
  )
}
