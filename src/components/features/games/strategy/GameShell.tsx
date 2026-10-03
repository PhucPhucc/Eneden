import type { ReactNode } from "react";

/** Shared frame: header with title and HUD, the map, then a side panel. */
export function GameShell({
  eyebrow,
  title,
  hud,
  map,
  panel,
  overlay,
}: {
  eyebrow: string;
  title: string;
  hud: ReactNode;
  map: ReactNode;
  panel: ReactNode;
  overlay?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-emerald-950/15 bg-[#dff6e5] text-emerald-950 shadow-[0_24px_70px_rgba(21,78,66,0.18)] dark:border-emerald-100/15 dark:bg-[#102d2a] dark:text-emerald-50">
      <header className="grid gap-3 border-b border-emerald-950/10 px-4 py-3 sm:px-5 lg:grid-cols-[1fr_auto] lg:items-center dark:border-emerald-100/10">
        <div>
          <p className="text-xs font-semibold text-emerald-700 dark:text-amber-300">
            {eyebrow}
          </p>
          <h2 className="font-display text-lg font-bold sm:text-xl">{title}</h2>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{hud}</div>
      </header>
      <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        <div className="border-b border-emerald-950/10 lg:border-r lg:border-b-0 dark:border-emerald-100/10">
          {map}
        </div>
        <div className="p-4 sm:p-5">{panel}</div>
      </div>
      {overlay && (
        <div className="absolute inset-0 z-10 grid place-items-center overflow-y-auto bg-emerald-950/72 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-3xl border border-white/20 bg-[#f4fff4] p-5 text-emerald-950 shadow-2xl sm:p-7 dark:bg-[#173b35] dark:text-emerald-50">
            {overlay}
          </div>
        </div>
      )}
    </section>
  );
}
