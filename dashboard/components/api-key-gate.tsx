'use client'

import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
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
        Loading…
      </div>
    )
  }

  if (needsKey) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background px-6">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-md space-y-4 rounded-lg border border-border bg-card p-6"
        >
          <div className="space-y-1">
            <h1 className="text-lg font-medium tracking-tight">AgentGuard</h1>
            <p className="text-sm text-muted-foreground">
              Enter your organization API key. It is stored only in this browser&apos;s localStorage
              and sent as <code className="font-mono text-foreground">X-API-Key</code>.
            </p>
          </div>
          <label className="block space-y-2">
            <span className="text-sm text-muted-foreground">API key</span>
            <input
              type="password"
              autoComplete="off"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="ag_…"
            />
          </label>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="w-full">
            Continue
          </Button>
        </form>
      </div>
    )
  }

  return <>{children}</>
}
