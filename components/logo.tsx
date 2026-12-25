import Link from 'next/link'
import { Navigation2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/dashboard"
      className={cn('flex items-center gap-2 font-semibold tracking-tight', className)}
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Navigation2 className="size-4 rotate-45 fill-current" aria-hidden="true" />
      </span>
      <span className="text-base text-foreground">DataPilot</span>
    </Link>
  )
}
