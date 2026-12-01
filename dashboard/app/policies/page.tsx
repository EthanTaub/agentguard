'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import {
  createPolicy,
  deletePolicy,
  fetchPolicies,
  type Policy,
  type PolicyMode,
} from '@/lib/api'

const emptyForm = {
  name: '',
  scope: 'chat.completions',
  mode: 'Enforce' as PolicyMode,
  keywords: '',
}

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function load(signal?: AbortSignal) {
    setLoading(true)
    setError(null)
    try {
      const list = await fetchPolicies(signal)
      if (signal?.aborted) return
      setPolicies(list)
    } catch (err) {
      if (signal?.aborted) return
      setPolicies([])
      setError(err instanceof Error ? err.message : 'Failed to load policies')
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    return () => controller.abort()
  }, [])

  async function onCreate(e: FormEvent) {
    e.preventDefault()
    setFormError(null)
    const name = form.name.trim()
    if (!name) {
      setFormError('Name is required')
      return
    }
    const keywords = form.keywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)

    setSaving(true)
    try {
      const created = await createPolicy({
        name,
        scope: form.scope.trim() || '*',
        mode: form.mode,
        keywords,
      })
      setPolicies((prev) => [...prev, created])
      setForm(emptyForm)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create policy')
    } finally {
      setSaving(false)
    }
  }

  async function onDelete(id: string) {
    setDeletingId(id)
    setError(null)
    try {
      await deletePolicy(id)
      setPolicies((prev) => prev.filter((p) => p.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete policy')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      <PageHeader title="Policies" description="Rules evaluated on every agent action before it executes." />
      <div className="flex flex-col gap-6 px-6 py-8 md:px-10">
        <form
          onSubmit={onCreate}
          className="rounded-lg border border-border bg-card px-5 py-5"
          aria-labelledby="create-policy-heading"
        >
          <h2 id="create-policy-heading" className="text-sm font-medium">
            Create policy
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Posts to <code className="font-mono">POST /v1/policies</code>. Keywords are comma-separated
            substrings matched against the prompt.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="text-muted-foreground">Name</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="block-pii-leak"
                className="mt-1 h-8 w-full rounded-md border border-border bg-background px-2.5 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </label>
            <label className="block text-xs">
              <span className="text-muted-foreground">Scope</span>
              <input
                value={form.scope}
                onChange={(e) => setForm((f) => ({ ...f, scope: e.target.value }))}
                placeholder="chat.completions"
                className="mt-1 h-8 w-full rounded-md border border-border bg-background px-2.5 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </label>
            <label className="block text-xs">
              <span className="text-muted-foreground">Mode</span>
              <select
                value={form.mode}
                onChange={(e) =>
                  setForm((f) => ({ ...f, mode: e.target.value as PolicyMode }))
                }
                className="mt-1 h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="Enforce">Enforce</option>
                <option value="Monitor">Monitor</option>
              </select>
            </label>
            <label className="block text-xs sm:col-span-2">
              <span className="text-muted-foreground">Keywords (comma-separated)</span>
              <input
                value={form.keywords}
                onChange={(e) => setForm((f) => ({ ...f, keywords: e.target.value }))}
                placeholder="ssn, social security, credit card"
                className="mt-1 h-8 w-full rounded-md border border-border bg-background px-2.5 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </label>
          </div>

          {formError ? (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="mt-4">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Creating…' : 'Create policy'}
            </Button>
          </div>
        </form>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {loading ? (
            <li className="px-5 py-8 text-sm text-muted-foreground">Loading policies…</li>
          ) : policies.length === 0 ? (
            <li className="px-5 py-8 text-sm text-muted-foreground">No policies configured.</li>
          ) : (
            policies.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm">{p.name}</p>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">{p.scope}</p>
                  {p.keywords && p.keywords.length > 0 ? (
                    <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground" title={p.keywords.join(', ')}>
                      {p.keywords.join(', ')}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {p.severity ? (
                    <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                      {p.severity}
                    </span>
                  ) : null}
                  <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                    {p.mode}
                  </span>
                  <Button
                    type="button"
                    variant="destructive"
                    size="xs"
                    disabled={deletingId === p.id}
                    onClick={() => void onDelete(p.id)}
                  >
                    {deletingId === p.id ? 'Deleting…' : 'Delete'}
                  </Button>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </>
  )
}
