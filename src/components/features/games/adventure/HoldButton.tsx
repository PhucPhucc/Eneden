"use client";

import type { ReactNode } from "react";

/** Touch button that reports press and release, for continuous steering. */
export function HoldButton({
  label,
  onChange,
  children,
}: {
  label: string;
  onChange: (pressed: boolean) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        onChange(true);
      }}
      onPointerUp={() => onChange(false)}
      onPointerCancel={() => onChange(false)}
      onContextMenu={(event) => event.preventDefault()}
      className="grid size-14 touch-none place-items-center rounded-2xl border border-white/50 bg-emerald-950/75 text-white shadow-lg select-none active:scale-95"
    >
      {children}
    </button>
  );
}
