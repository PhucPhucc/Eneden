import { cn } from "@/lib/utils";

/** Compact HUD stat; `ratio` (0–1) draws a bar so changes read at a glance. */
export function StatMeter({
  label,
  value,
  ratio,
  warn = false,
}: {
  label: string;
  value: string | number;
  ratio?: number;
  warn?: boolean;
}) {
  return (
    <div className="min-w-0 rounded-xl bg-white/60 px-2.5 py-1.5 dark:bg-white/5">
      <p className="truncate text-[11px] font-semibold opacity-70">{label}</p>
      <p
        className={cn(
          "font-display text-base font-bold tabular-nums",
          warn && "text-red-700 dark:text-red-300",
        )}
      >
        {value}
      </p>
      {ratio !== undefined && (
        <progress
          className="mt-1 block h-1.5 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-emerald-600 [&::-webkit-progress-bar]:bg-emerald-950/10 [&::-webkit-progress-value]:bg-emerald-600 dark:[&::-webkit-progress-bar]:bg-white/10 dark:[&::-webkit-progress-value]:bg-amber-300"
          max={1}
          value={Math.max(0, Math.min(1, ratio))}
          aria-hidden
        />
      )}
    </div>
  );
}
