'use client'

import { useEffect, useId, useState, type FormEvent } from 'react'
import { FileWarning, Pencil, Plus, ShieldOff, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import {
  createPolicy,
  deletePolicy,
  fetchPolicies,
  updatePolicy,
  type Policy,
  type PolicyMode,
  type PolicySeverity,
} from '@/lib/api'
import { cn } from '@/lib/utils'

type PolicyFormState = {
  name: string
  scope: string
  mode: PolicyMode
  keywords: string
  severity: PolicySeverity | ''
  priority: string
}

const emptyForm: PolicyFormState = {
  name: '',
  scope: 'chat.completions',
  mode: 'Enforce',
  keywords: '',
  severity: '',
  priority: '',
}

function policyToForm(p: Policy): PolicyFormState {
  return {
    name: p.name,
    scope: p.scope,
    mode: p.mode,
    keywords: (p.keywords ?? []).join(', '),
    severity: p.severity ?? '',
    priority: p.priority != null ? String(p.priority) : '',
  }
}

function parseKeywords(raw: string): string[] {
  return raw
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
}

function severityTone(severity?: PolicySeverity) {
  switch (severity) {
    case 'critical':
      return 'border-destructive/40 text-destructive'
    case 'high':
      return 'border-destructive/25 text-destructive/90'
    case 'medium':
      return 'border-border text-foreground'
    default:
      return 'border-border text-muted-foreground'
  }
}

function PolicyFormFields({
  form,
  setForm,
  idPrefix,
}: {
  form: PolicyFormState
  setForm: (updater: (f: PolicyFormState) => PolicyFormState) => void
  idPrefix: string
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block text-xs" htmlFor={`${idPrefix}-name`}>
        <span className="text-muted-foreground">Name</span>
        <input
          id={`${idPrefix}-name`}
          required
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="block-pii-leak"
          className="mt-1 h-8 w-full rounded-md border border-border bg-background px-2.5 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </label>
      <label className="block text-xs" htmlFor={`${idPrefix}-scope`}>
        <span className="text-muted-foreground">Scope</span>
        <input
          id={`${idPrefix}-scope`}
          value={form.scope}
          onChange={(e) => setForm((f) => ({ ...f, scope: e.target.value }))}
          placeholder="chat.completions"
          className="mt-1 h-8 w-full rounded-md border border-border bg-background px-2.5 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </label>
      <label className="block text-xs" htmlFor={`${idPrefix}-mode`}>
        <span className="text-muted-foreground">Mode</span>
        <select
          id={`${idPrefix}-mode`}
          value={form.mode}
          onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value as PolicyMode }))}
          className="mt-1 h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="Enforce">Enforce</option>
          <option value="Monitor">Monitor</option>
        </select>
      </label>
      <label className="block text-xs" htmlFor={`${idPrefix}-severity`}>
        <span className="text-muted-foreground">Severity</span>
        <select
          id={`${idPrefix}-severity`}
          value={form.severity}
          onChange={(e) =>
            setForm((f) => ({ ...f, severity: e.target.value as PolicySeverity | '' }))
          }
          className="mt-1 h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">Unset</option>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
          <option value="critical">critical</option>
        </select>
      </label>
      <label className="block text-xs" htmlFor={`${idPrefix}-priority`}>
        <span className="text-muted-foreground">Priority</span>
        <input
          id={`${idPrefix}-priority`}
          type="number"
          inputMode="numeric"
          value={form.priority}
          onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
          placeholder="70"
          className="mt-1 h-8 w-full rounded-md border border-border bg-background px-2.5 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </label>
      <label className="block text-xs sm:col-span-2" htmlFor={`${idPrefix}-keywords`}>
        <span className="text-muted-foreground">Keywords (comma-separated)</span>
        <input
          id={`${idPrefix}-keywords`}
          value={form.keywords}
          onChange={(e) => setForm((f) => ({ ...f, keywords: e.target.value }))}
          placeholder="ssn, social security, credit card"
          className="mt-1 h-8 w-full rounded-md border border-border bg-background px-2.5 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </label>
    </div>
  )
}

export default function PoliciesPage() {
  const createId = useId()
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<PolicyFormState>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<PolicyFormState>(emptyForm)
  const [editError, setEditError] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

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
    const keywords = parseKeywords(form.keywords)
    const priorityRaw = form.priority.trim()
    const priority = priorityRaw === '' ? undefined : Number(priorityRaw)
    if (priority != null && !Number.isFinite(priority)) {
      setFormError('Priority must be a number')
      return
    }

    setSaving(true)
    try {
      const created = await createPolicy({
        name,
        scope: form.scope.trim() || '*',
        mode: form.mode,
        keywords,
        severity: form.severity || undefined,
        priority,
      })
      setPolicies((prev) => [...prev, created])
      setForm(emptyForm)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create policy')
    } finally {
      setSaving(false)
    }
  }

  function startEdit(policy: Policy) {
    setEditingId(policy.id)
    setEditForm(policyToForm(policy))
    setEditError(null)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditError(null)
    setUpdating(false)
  }

  async function onUpdate(e: FormEvent) {
    e.preventDefault()
    if (!editingId) return
    setEditError(null)
    const name = editForm.name.trim()
    if (!name) {
      setEditError('Name is required')
      return
    }
    const keywords = parseKeywords(editForm.keywords)
    const priorityRaw = editForm.priority.trim()
    const priority = priorityRaw === '' ? undefined : Number(priorityRaw)
    if (priority != null && !Number.isFinite(priority)) {
      setEditError('Priority must be a number')
      return
    }

    setUpdating(true)
    try {
      const updated = await updatePolicy(editingId, {
        name,
        scope: editForm.scope.trim() || '*',
        mode: editForm.mode,
        keywords,
        severity: editForm.severity || undefined,
        priority,
      })
      setPolicies((prev) => prev.map((p) => (p.id === editingId ? updated : p)))
      cancelEdit()
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Failed to update policy')
      setUpdating(false)
    }
  }

  async function onDelete(id: string) {
    if (!window.confirm('Delete this policy? This cannot be undone.')) return
    setDeletingId(id)
    setError(null)
    try {
      await deletePolicy(id)
      setPolicies((prev) => prev.filter((p) => p.id !== id))
      if (editingId === id) cancelEdit()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete policy')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Policies"
        description="Rules evaluated on every agent action before it executes."
      />
      <div className="flex flex-col gap-6 px-4 py-6 sm:px-6 md:px-10 md:py-8">
        <form
          onSubmit={onCreate}
          className="ag-enter rounded-lg border border-border bg-card px-5 py-5"
          aria-labelledby="create-policy-heading"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-8 items-center justify-center rounded-md border border-border bg-muted/40">
              <Plus className="size-4 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 id="create-policy-heading" className="text-sm font-medium tracking-tight">
                Create policy
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Posts to <code className="font-mono">POST /v1/policies</code>. Keywords are
                comma-separated substrings matched against the prompt.
              </p>
            </div>
          </div>

          <div className="mt-4">
            <PolicyFormFields form={form} setForm={setForm} idPrefix={createId} />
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
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/25 bg-destructive/10 px-4 py-3"
            role="alert"
          >
            <div className="flex items-start gap-2">
              <FileWarning className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-destructive">Could not sync policies</p>
                <p className="mt-0.5 text-xs text-destructive/80">{error}</p>
              </div>
            </div>
            <Button type="button" variant="outline" size="xs" onClick={() => void load()}>
              Retry
            </Button>
          </div>
        ) : null}

        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {loading ? (
            <li className="px-5 py-10 text-center text-sm text-muted-foreground">
              Loading policies…
            </li>
          ) : policies.length === 0 ? (
            <li className="px-5 py-12 text-center">
              <ShieldOff
                className="mx-auto size-8 text-muted-foreground/50"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-medium">No policies configured</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Create a rule above to start evaluating agent prompts.
              </p>
            </li>
          ) : (
            policies.map((p, index) => (
              <li
                key={p.id}
                className="ag-enter px-5 py-4"
                style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
              >
                {editingId === p.id ? (
                  <form onSubmit={onUpdate} className="space-y-4" aria-label={`Edit ${p.name}`}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Edit policy · <span className="font-mono normal-case">{p.id}</span>
                      </p>
                      <p className="font-mono text-[10px] text-muted-foreground">
                        PATCH /v1/policies/{p.id}
                      </p>
                    </div>
                    <PolicyFormFields
                      form={editForm}
                      setForm={setEditForm}
                      idPrefix={`edit-${p.id}`}
                    />
                    {editError ? (
                      <p className="text-sm text-destructive" role="alert">
                        {editError}
                      </p>
                    ) : null}
                    <div className="flex flex-wrap gap-2">
                      <Button type="submit" size="sm" disabled={updating}>
                        {updating ? 'Saving…' : 'Save changes'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={cancelEdit}
                        disabled={updating}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-sm tracking-tight">{p.name}</p>
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">{p.scope}</p>
                      {p.keywords && p.keywords.length > 0 ? (
                        <p
                          className="mt-1 truncate font-mono text-[11px] text-muted-foreground"
                          title={p.keywords.join(', ')}
                        >
                          {p.keywords.join(', ')}
                        </p>
                      ) : null}
                      <p className="mt-1 font-mono text-[10px] text-muted-foreground/70">{p.id}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {p.priority != null ? (
                        <span className="rounded-md border border-border px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                          p{p.priority}
                        </span>
                      ) : null}
                      {p.severity ? (
                        <span
                          className={cn(
                            'rounded-md border px-2 py-0.5 text-xs capitalize',
                            severityTone(p.severity),
                          )}
                        >
                          {p.severity}
                        </span>
                      ) : null}
                      <span
                        className={cn(
                          'rounded-md border px-2 py-0.5 text-xs',
                          p.mode === 'Enforce'
                            ? 'border-brand/30 bg-brand/10 text-brand'
                            : 'border-border text-muted-foreground',
                        )}
                      >
                        {p.mode}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => startEdit(p)}
                      >
                        <Pencil className="size-3" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="xs"
                        disabled={deletingId === p.id}
                        onClick={() => void onDelete(p.id)}
                      >
                        <Trash2 className="size-3" aria-hidden="true" />
                        {deletingId === p.id ? 'Deleting…' : 'Delete'}
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            ))
          )}
        </ul>
      </div>
    </>
  )
}
