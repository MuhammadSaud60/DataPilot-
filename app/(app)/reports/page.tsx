import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { ReportsWorkspace } from '@/components/reports/reports-workspace'

export const metadata: Metadata = { title: 'Reports' }

export default function ReportsPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Reports"
        description="Generate written business reports from your data and download them to share."
      />
      <ReportsWorkspace />
    </div>
  )
}
