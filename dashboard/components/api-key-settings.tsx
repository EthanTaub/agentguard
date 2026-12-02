'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { BookOpen, CheckCircle2, CircleAlert, KeyRound, Link2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  API_BASE_URL,
  DOCS_API_URL,
  DOCS_QUICKSTART_URL,
  clearStoredApiKey,
  getApiKey,
  getStoredApiKey,
  hasEnvApiKey,
  probeApiHealth,
  setStoredApiKey,
} from '@/lib/api'
import { cn } from '@/lib/utils'

export function ApiKeySettings() {
  const [draft, setDraft] = useState('')
  const [stored, setStored] = useState('')
  const [saved, setSaved] = useState(false)
  const [health, setHealth] = useState<{
    ok: boolean
    status?: number
    latencyMs: number
  } | null>(null)
  const [probing, setProbing] = useState(false)
  const envConfigured = hasEnvApiKey()

  useEffect(() => {
    const current = getStoredApiKey()
    setStored(current)
    setDraft(current)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      setProbing(true)
      const result = await probeApiHealth(controller.signal)
      if (!controller.signal.aborted) {
        setHealth(result)
        setProbing(false)
      }
    })()
    return () => controller.abort()
  }, [])

  function refresh() {
    const current = getStoredApiKey()
    setStored(current)
    setDraft(current)
  }

  function onSave(e: FormEvent) {
    e.preventDefault()
    setStoredApiKey(draft)
    refresh()
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1500)
  }

  function onClear() {
    clearStoredApiKey()
    setDraft('')
    setStored('')
    setSaved(false)
  }

  async function recheckHealth() {
    setProbing(true)
    const result = await probeApiHealth()
    setHealth(result)
    setProbing(false)
  }

  const active = Boolean(getApiKey())
  const source = envConfigured ? 'environment' : stored ? 'browser localStorage' : 'none'

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-border bg-card px-5 py-4 space-y-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-8 items-center justify-center rounded-md border border-border bg-muted/40">
            <Link2 className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-medium tracking-tight">API endpoint</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Resolved from <code className="font-mono text-foreground">NEXT_PUBLIC_API_URL</code>{' '}
              (or <code className="font-mono text-foreground">NEXT_PUBLIC_AGENTGUARD_API_URL</code>
              ).
            </p>
          </div>
        </div>

        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-border bg-background/60 px-3 py-2.5">
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">Base URL</dt>
            <dd className="mt-1 break-all font-mono text-xs">{API_BASE_URL}</dd>
          </div>
          <div className="rounded-md border border-border bg-background/60 px-3 py-2.5">
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">Health</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2 text-xs">
              {probing && !health ? (
                <span className="text-muted-foreground">Checking…</span>
              ) : health?.ok ? (
                <>
                  <span className="inline-flex items-center gap-1.5 text-success">
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    Reachable
                  </span>
                  <span className="font-mono text-muted-foreground">{health.latencyMs}ms</span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5 text-destructive">
                    <CircleAlert className="size-3.5" aria-hidden="true" />
                    Unreachable
                  </span>
                  {health?.status != null ? (
                    <span className="font-mono text-muted-foreground">HTTP {health.status}</span>
                  ) : null}
                </>
              )}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => void recheckHealth()}
                disabled={probing}
              >
                {probing ? 'Checking…' : 'Recheck'}
              </Button>
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-lg border border-border bg-card px-5 py-4 space-y-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-8 items-center justify-center rounded-md border border-border bg-muted/40">
            <KeyRound className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-medium tracking-tight">API authentication</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Prefer{' '}
              <code className="font-mono text-foreground">NEXT_PUBLIC_AGENTGUARD_API_KEY</code> in
              deployed environments. For local MVP use, paste a key below — stored in localStorage
              and sent as <code className="font-mono text-foreground">X-API-Key</code>.
            </p>
          </div>
        </div>

        <div
          className={cn(
            'flex flex-wrap items-center gap-2 rounded-md border px-3 py-2 text-sm',
            active
              ? 'border-success/25 bg-success/10 text-success'
              : 'border-destructive/25 bg-destructive/10 text-destructive',
          )}
          role="status"
        >
          {active ? (
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          ) : (
            <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
          )}
          <span>
            {active ? `Configured via ${source}` : 'No API key configured'}
          </span>
        </div>

        {envConfigured ? (
          <p className="text-sm text-muted-foreground">
            An environment key is set and takes precedence over localStorage. Clear or change it in
            your deployment env to rotate.
          </p>
        ) : (
          <form onSubmit={onSave} className="space-y-3">
            <label className="block space-y-2">
              <span className="text-sm text-muted-foreground">Browser API key</span>
              <input
                type="password"
                autoComplete="off"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                placeholder="ag_…"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="sm">
                {saved ? 'Saved' : 'Save key'}
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={onClear}>
                Clear
              </Button>
            </div>
          </form>
        )}
      </section>

      <section className="rounded-lg border border-border bg-card px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-8 items-center justify-center rounded-md border border-border bg-muted/40">
            <BookOpen className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-medium tracking-tight">Documentation</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Evaluate API, policy CRUD, and local smoke checks.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={DOCS_QUICKSTART_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-7 items-center rounded-md border border-border px-2.5 text-xs transition-colors hover:bg-muted"
              >
                Quickstart
              </a>
              <a
                href={DOCS_API_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-7 items-center rounded-md border border-border px-2.5 text-xs transition-colors hover:bg-muted"
              >
                API reference
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
