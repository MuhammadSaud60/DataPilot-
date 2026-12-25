import { AppSidebar } from '@/components/app-sidebar'
import { AppTopbar } from '@/components/app-topbar'
import { DatasetProvider } from '@/components/dataset-provider'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <DatasetProvider>
      <div className="flex min-h-dvh">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppTopbar />
          <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </DatasetProvider>
  )
}
