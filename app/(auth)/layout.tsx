import { Logo } from '@/components/logo'
import { AuthShowcase } from '@/components/auth/auth-showcase'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh grid-cols-1 bg-card lg:grid-cols-2">
      <div className="flex flex-col gap-10 p-6 md:p-10">
        <Logo />
        <main className="flex flex-1 items-center justify-center">{children}</main>
        <p className="text-xs text-muted-foreground">© 2026 DataPilot, Inc.</p>
      </div>
      <AuthShowcase />
    </div>
  )
}
