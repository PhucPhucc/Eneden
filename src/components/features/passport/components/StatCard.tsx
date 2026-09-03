export function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <article className="rounded-2xl border border-border bg-card/85 p-5 ring-1 ring-white/5 backdrop-blur">
      <p className="font-body text-4xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      <p className="mt-2 font-body text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
    </article>
  );
}
