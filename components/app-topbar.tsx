'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Bell, Menu, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SidebarContent, navItems } from '@/components/app-sidebar'
import { useDatasets } from '@/components/dataset-provider'

export function AppTopbar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const { datasets, activeDataset, setActiveId } = useDatasets()
  const title =
    navItems.find((item) => pathname.startsWith(item.href))?.label ?? 'DataPilot'

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur md:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation"
        >
          <Menu />
        </Button>

        <h1 className="text-base font-semibold text-foreground">{title}</h1>

        <div className="ml-auto flex items-center gap-2">
          <label className="relative hidden md:block">
            <span className="sr-only">Search</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search reports, datasets..."
              className="h-9 w-64 rounded-lg border bg-background pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
            />
          </label>

          <label className="flex items-center">
            <span className="sr-only">Active dataset</span>
            <select
              value={activeDataset.id}
              onChange={(e) => setActiveId(e.target.value)}
              className="h-9 max-w-40 truncate rounded-lg border bg-background px-2 text-sm text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/30 sm:max-w-56"
            >
              {datasets.map((dataset) => (
                <option key={dataset.id} value={dataset.id}>
                  {dataset.name}
                </option>
              ))}
            </select>
          </label>

          <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
            <Bell />
            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" />
          </Button>

          <div
            className="hidden size-8 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground sm:flex"
            aria-label="Signed in as Alex Morgan"
            role="img"
          >
            AM
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            className="absolute inset-0 bg-foreground/30"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
          />
          <div className="absolute inset-y-0 left-0 w-72 border-r bg-sidebar shadow-xl animate-in slide-in-from-left">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-3"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation"
            >
              <X />
            </Button>
            <SidebarContent onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}
    </>
  )
}
