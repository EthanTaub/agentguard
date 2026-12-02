export function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className="relative flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 py-6 md:px-10">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,oklch(0.68_0.16_250_/_0.08),transparent_55%)]"
        aria-hidden="true"
      />
      <div className="relative">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          AgentGuard
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-balance md:text-[1.75rem]">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground text-pretty">{description}</p>
      </div>
      <div className="relative flex items-center gap-2 rounded-md border border-border bg-card/80 px-2.5 py-1.5 font-mono text-xs text-muted-foreground backdrop-blur-sm">
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-50" />
          <span className="relative inline-flex size-1.5 rounded-full bg-success" />
        </span>
        Live feed
      </div>
    </header>
  )
}
