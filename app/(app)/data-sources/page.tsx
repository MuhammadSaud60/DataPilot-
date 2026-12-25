import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { FileUpload } from '@/components/data/file-upload'
import { DatasetList } from '@/components/data/dataset-list'
import { DatasetPreview } from '@/components/data/dataset-preview'
import { Connectors } from '@/components/data/connectors'

export const metadata: Metadata = { title: 'Data Sources' }

export default function DataSourcesPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Data sources"
        description="Upload spreadsheets or connect databases. Files are processed in your browser."
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="flex flex-col gap-6 xl:col-span-3">
          <FileUpload />
          <Connectors />
        </div>
        <div className="xl:col-span-2">
          <DatasetList />
        </div>
      </div>
      <DatasetPreview />
    </div>
  )
}
