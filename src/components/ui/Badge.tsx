export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border border-border bg-background/60 px-2 py-0.5 font-mono text-xs text-muted">
      {children}
    </span>
  );
}
