'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BarChart3,
  Database,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
} from 'lucide-react'
import { Logo } from '@/components/logo'
import { useDatasets } from '@/components/dataset-provider'
import { cn } from '@/lib/utils'

export const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/data-sources', label: 'Data Sources', icon: Database },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/assistant', label: 'AI Assistant', icon: Sparkles },
  { href: '/reports', label: 'Reports', icon: FileText },
]

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const { datasets } = useDatasets()

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Logo className="px-2 pt-1" />

      <nav aria-label="Main" className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
              {href === '/data-sources' && (
                <span className="ml-auto rounded-md bg-muted px-1.5 font-mono text-xs text-muted-foreground">
                  {datasets.length}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-4">
        <div className="flex flex-col gap-2 rounded-xl border bg-secondary p-4">
          <p className="text-sm font-medium text-secondary-foreground">
            Ask anything about your data
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Get answers, trends, and summaries in plain English.
          </p>
          <Link
            href="/assistant"
            onClick={onNavigate}
            className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            Open assistant
          </Link>
        </div>

        <div className="flex flex-col gap-1 border-t pt-4">
          <button
            type="button"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground hover:bg-muted"
          >
            <Settings className="size-4" aria-hidden="true" />
            Settings
          </button>
          <Link
            href="/login"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground hover:bg-muted"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </Link>
        </div>
      </div>
    </div>
  )
}

export function AppSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-sidebar lg:block">
      <div className="sticky top-0 h-dvh">
        <SidebarContent />
      </div>
    </aside>
  )
}
