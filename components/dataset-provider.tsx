'use client'

import { createContext, useContext, useMemo, useState } from 'react'
import type { Dataset } from '@/lib/dataset'
import { getSampleDataset } from '@/lib/sample-data'

type DatasetContextValue = {
  datasets: Dataset[]
  activeDataset: Dataset
  setActiveId: (id: string) => void
  addDataset: (dataset: Dataset) => void
  removeDataset: (id: string) => void
}

const DatasetContext = createContext<DatasetContextValue | null>(null)

/**
 * Holds the datasets for the current session so the upload, analytics,
 * assistant, and reports pages all work with the same data.
 */
export function DatasetProvider({ children }: { children: React.ReactNode }) {
  const [datasets, setDatasets] = useState<Dataset[]>(() => [getSampleDataset()])
  const [activeId, setActiveId] = useState('sample-sales')

  const value = useMemo<DatasetContextValue>(() => {
    const activeDataset =
      datasets.find((d) => d.id === activeId) ?? datasets[0]

    return {
      datasets,
      activeDataset,
      setActiveId,
      addDataset: (dataset) => {
        setDatasets((current) => [dataset, ...current])
        setActiveId(dataset.id)
      },
      removeDataset: (id) => {
        setDatasets((current) =>
          current.length > 1 ? current.filter((d) => d.id !== id) : current,
        )
        if (id === activeId) setActiveId('sample-sales')
      },
    }
  }, [datasets, activeId])

  return <DatasetContext value={value}>{children}</DatasetContext>
}

export function useDatasets() {
  const context = useContext(DatasetContext)
  if (!context) {
    throw new Error('useDatasets must be used inside <DatasetProvider>.')
  }
  return context
}
