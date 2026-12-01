export function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 py-6 md:px-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 font-mono text-xs text-muted-foreground">
        <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
        Live · Last 7 days
      </div>
    </header>
  )
}
