'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/page-header'
import { fetchPolicies, type Policy } from '@/lib/api'

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const list = await fetchPolicies(controller.signal)
        setPolicies(list)
      } catch (err) {
        if (controller.signal.aborted) return
        setPolicies([])
        setError(err instanceof Error ? err.message : 'Failed to load policies')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [])

  return (
    <>
      <PageHeader title="Policies" description="Rules evaluated on every agent action before it executes." />
      <div className="px-6 py-8 md:px-10">
        {error ? (
          <p className="mb-4 text-sm text-destructive" role="alert">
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
                </div>
                <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                  {p.mode}
                </span>
              </li>
            ))
          )}
        </ul>
      </div>
    </>
  )
}
