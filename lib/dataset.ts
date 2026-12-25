export type CellValue = string | number | null

export type DataRow = Record<string, CellValue>

export type ColumnType = 'number' | 'text'

export type Column = {
  name: string
  type: ColumnType
}

export type Dataset = {
  id: string
  name: string
  source: 'sample' | 'csv' | 'excel'
  columns: Column[]
  rows: DataRow[]
  addedAt: string
}

export const MAX_FILE_SIZE_MB = 10
export const MAX_ROWS = 50_000

/** Turns "1,234.50" or "$99" into a number, otherwise keeps the text. */
function normalizeCell(value: unknown): CellValue {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  const text = String(value).trim()
  const numeric = text.replace(/[$€£,%\s]/g, '')
  if (numeric !== '' && !Number.isNaN(Number(numeric))) return Number(numeric)
  return text
}

/** A column is numeric when most of its non-empty values are numbers. */
export function inferColumns(rows: DataRow[]): Column[] {
  if (rows.length === 0) return []
  const names = Object.keys(rows[0])
  return names.map((name) => {
    const values = rows.map((row) => row[name]).filter((v) => v !== null)
    const numericCount = values.filter((v) => typeof v === 'number').length
    const isNumber = values.length > 0 && numericCount / values.length >= 0.8
    return { name, type: isNumber ? 'number' : 'text' }
  })
}

export function createDataset(
  name: string,
  source: Dataset['source'],
  rawRows: Record<string, unknown>[],
): Dataset {
  const rows = rawRows.slice(0, MAX_ROWS).map((raw) => {
    const row: DataRow = {}
    for (const [key, value] of Object.entries(raw)) {
      const column = key.trim()
      if (column) row[column] = normalizeCell(value)
    }
    return row
  })

  return {
    id: crypto.randomUUID(),
    name,
    source,
    columns: inferColumns(rows),
    rows,
    addedAt: new Date().toISOString(),
  }
}

/** Reads a CSV or Excel file in the browser and returns a dataset. */
export async function parseFile(file: File): Promise<Dataset> {
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`File is larger than ${MAX_FILE_SIZE_MB} MB.`)
  }

  const extension = file.name.split('.').pop()?.toLowerCase()
  const baseName = file.name.replace(/\.[^.]+$/, '')

  if (extension === 'csv') {
    const Papa = (await import('papaparse')).default
    const text = await file.text()
    const result = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
    })
    if (result.data.length === 0) throw new Error('The CSV file has no rows.')
    return createDataset(baseName, 'csv', result.data)
  }

  if (extension === 'xlsx' || extension === 'xls') {
    const XLSX = await import('xlsx')
    const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
    const data = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet)
    if (data.length === 0) throw new Error('The first sheet has no rows.')
    return createDataset(baseName, 'excel', data)
  }

  throw new Error('Please upload a .csv, .xlsx, or .xls file.')
}

export type AggregateMethod = 'sum' | 'average' | 'count'

/** Groups rows by one column and combines a numeric column for charting. */
export function aggregate(
  rows: DataRow[],
  groupBy: string,
  valueKey: string,
  method: AggregateMethod = 'sum',
) {
  const groups = new Map<string, { total: number; count: number }>()

  for (const row of rows) {
    const key = String(row[groupBy] ?? 'Unknown')
    const value = typeof row[valueKey] === 'number' ? (row[valueKey] as number) : 0
    const group = groups.get(key) ?? { total: 0, count: 0 }
    group.total += value
    group.count += 1
    groups.set(key, group)
  }

  return Array.from(groups, ([label, { total, count }]) => ({
    label,
    value:
      method === 'count'
        ? count
        : method === 'average'
          ? Math.round((total / count) * 100) / 100
          : Math.round(total * 100) / 100,
  }))
}

/** A compact text description of a dataset that the AI can reason about. */
export function describeDataset(dataset: Dataset, sampleSize = 40): string {
  const stats = dataset.columns
    .filter((c) => c.type === 'number')
    .map((c) => {
      const values = dataset.rows
        .map((r) => r[c.name])
        .filter((v): v is number => typeof v === 'number')
      if (values.length === 0) return `- ${c.name}: no values`
      const sum = values.reduce((a, b) => a + b, 0)
      return `- ${c.name}: sum=${round(sum)}, avg=${round(sum / values.length)}, min=${Math.min(...values)}, max=${Math.max(...values)}`
    })
    .join('\n')

  const header = dataset.columns.map((c) => c.name).join(',')
  const sample = dataset.rows
    .slice(0, sampleSize)
    .map((row) => dataset.columns.map((c) => row[c.name] ?? '').join(','))
    .join('\n')

  return [
    `Dataset name: ${dataset.name}`,
    `Rows: ${dataset.rows.length}`,
    `Columns: ${dataset.columns.map((c) => `${c.name} (${c.type})`).join(', ')}`,
    `Numeric column statistics (computed over all rows):\n${stats || 'none'}`,
    `First ${Math.min(sampleSize, dataset.rows.length)} rows as CSV:\n${header}\n${sample}`,
  ].join('\n\n')
}

function round(value: number) {
  return Math.round(value * 100) / 100
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat('en-US', options).format(value)
}

export function formatCurrency(value: number) {
  return formatNumber(value, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })
}

export function formatCompact(value: number) {
  return formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })
}
