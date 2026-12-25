'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Mode = 'login' | 'signup'

const copy = {
  login: {
    title: 'Welcome back',
    subtitle: 'Sign in to continue to DataPilot.',
    submit: 'Sign in',
    switchText: "Don't have an account?",
    switchLink: 'Create one',
    switchHref: '/signup',
  },
  signup: {
    title: 'Create your account',
    subtitle: 'Start turning your data into answers in minutes.',
    submit: 'Create account',
    switchText: 'Already have an account?',
    switchLink: 'Sign in',
    switchHref: '/login',
  },
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter()
  const text = copy[mode]
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password') ?? '')

    if (mode === 'signup' && password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setError(null)
    // Frontend only: connect an auth provider here before going to production.
    router.push('/dashboard')
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{text.title}</h1>
        <p className="text-sm text-muted-foreground">{text.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate={false}>
        {mode === 'signup' && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" name="name" autoComplete="name" required className="h-10" placeholder="Alex Morgan" />
          </div>
        )}

        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Work email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="h-10"
            placeholder="alex@company.com"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            {mode === 'login' && (
              <Link href="#" className="text-xs font-medium text-primary hover:underline">
                Forgot password?
              </Link>
            )}
          </div>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={mode === 'signup' ? 8 : undefined}
              className="h-10 pr-10"
              aria-describedby={mode === 'signup' ? 'password-hint' : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {mode === 'signup' && (
            <p id="password-hint" className="text-xs text-muted-foreground">
              At least 8 characters.
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="h-10">
          {text.submit}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {text.switchText}{' '}
        <Link href={text.switchHref} className="font-medium text-primary hover:underline">
          {text.switchLink}
        </Link>
      </p>
    </div>
  )
}
