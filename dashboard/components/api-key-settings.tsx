'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import {
  clearStoredApiKey,
  getApiKey,
  getStoredApiKey,
  hasEnvApiKey,
  setStoredApiKey,
} from '@/lib/api'

export function ApiKeySettings() {
  const [draft, setDraft] = useState('')
  const [stored, setStored] = useState('')
  const [saved, setSaved] = useState(false)
  const envConfigured = hasEnvApiKey()

  useEffect(() => {
    const current = getStoredApiKey()
    setStored(current)
    setDraft(current)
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

  const active = Boolean(getApiKey())
  const source = envConfigured ? 'environment' : stored ? 'localStorage' : 'none'

  return (
    <section className="rounded-lg border border-border bg-card px-5 py-4 space-y-4">
      <div>
        <h2 className="text-sm font-medium">API authentication</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Prefer <code className="font-mono text-foreground">NEXT_PUBLIC_AGENTGUARD_API_KEY</code> in
          deployed environments. For local MVP use, paste a key below — it is kept in localStorage and
          sent as <code className="font-mono text-foreground">X-API-Key</code>.
        </p>
      </div>

      <p className="font-mono text-sm">
        Status: {active ? `configured (${source})` : 'not set'}
      </p>

      {envConfigured ? (
        <p className="text-sm text-muted-foreground">
          An environment key is set and takes precedence over localStorage.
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
              className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
  )
}
