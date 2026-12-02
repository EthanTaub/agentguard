'use client'

import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { ShieldHalf } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DOCS_QUICKSTART_URL,
  getApiBaseUrl,
  getStoredApiKey,
  hasEnvApiKey,
  setStoredApiKey,
} from '@/lib/api'

type ApiKeyGateProps = {
  children: ReactNode
}

/**
 * MVP gate: if neither NEXT_PUBLIC_AGENTGUARD_API_KEY nor localStorage has a key,
 * prompt once before rendering the console. Env-configured deploys skip the form.
 */
export function ApiKeyGate({ children }: ApiKeyGateProps) {
  const [ready, setReady] = useState(false)
  const [needsKey, setNeedsKey] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setNeedsKey(!(hasEnvApiKey() || getStoredApiKey()))
    setReady(true)
  }, [])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const value = draft.trim()
    if (!value) {
      setError('Enter an API key to continue.')
      return
    }
    setStoredApiKey(value)
    setError(null)
    setNeedsKey(false)
  }

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="size-1.5 animate-pulse rounded-full bg-brand" aria-hidden="true" />
          Loading console…
        </span>
      </div>
    )
  }

  if (needsKey) {
    return (
      <div className="relative flex min-h-dvh items-center justify-center bg-background px-6">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,oklch(0.68_0.16_250_/_0.12),transparent_55%)]"
          aria-hidden="true"
        />
        <form
          onSubmit={onSubmit}
          className="relative w-full max-w-md space-y-4 rounded-lg border border-border bg-card/95 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.03)] backdrop-blur-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-md bg-foreground text-background">
              <ShieldHalf className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">AgentGuard</h1>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                Security console
              </p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Enter your organization API key to open the console. It stays in this browser&apos;s
            localStorage and is sent as{' '}
            <code className="font-mono text-foreground">X-API-Key</code>.
          </p>
          <p className="rounded-md border border-border bg-muted/30 px-3 py-2 font-mono text-[11px] text-muted-foreground break-all">
            API · {getApiBaseUrl()}
          </p>
          <label className="block space-y-2">
            <span className="text-sm text-muted-foreground">API key</span>
            <input
              type="password"
              autoComplete="off"
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              placeholder="ag_…"
            />
          </label>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="w-full">
            Continue to console
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Need a key? See the{' '}
            <a
              href={DOCS_QUICKSTART_URL}
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline-offset-4 hover:underline"
            >
              quickstart
            </a>
            .
          </p>
        </form>
      </div>
    )
  }

  return <>{children}</>
}
