import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * TV wall card: a rounded cream panel under a forest-green header band
 * (`plain` keeps the band light, for the secondary panels).
 */
export function ScreenCard({
  icon: Icon,
  title,
  lead,
  tone = "forest",
  action,
  className,
  bodyClassName,
  children,
}: {
  icon: LucideIcon;
  title: ReactNode;
  lead?: ReactNode;
  tone?: "forest" | "plain";
  /** Extra control at the end of the header (carousel arrows). */
  action?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  const forest = tone === "forest";
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-3xl bg-trip-card shadow-trip ring-1 ring-trip-earth/8",
        className,
      )}
    >
      <header
        className={cn(
          "relative flex shrink-0 items-center gap-3 overflow-hidden px-5 py-3",
          forest
            ? "bg-trip-forest text-trip-cream"
            : "border-b border-trip-earth/10 text-trip-forest",
        )}
      >
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full",
            forest
              ? "bg-trip-cream/12 text-trip-sun ring-1 ring-trip-cream/20"
              : "bg-trip-sun text-trip-earth",
          )}
        >
          <Icon aria-hidden className="size-6" strokeWidth={2.25} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <h2 className="font-trip-display text-balance text-[1.75rem] leading-none font-extrabold">
            {title}
          </h2>
          {lead && (
            <span
              className={cn(
                "mt-1 truncate text-[0.95rem] font-medium",
                forest ? "text-trip-mint/85" : "text-trip-earth/70",
              )}
            >
              {lead}
            </span>
          )}
        </span>
        {action}
        {forest && <HeaderLeaves />}
      </header>
      <div className={cn("relative min-h-0 flex-1", bodyClassName)}>
        {children}
      </div>
    </section>
  );
}

/** Two quiet leaves tucked into the header band's corner. */
function HeaderLeaves() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 80 48"
      className="pointer-events-none absolute -right-2 -bottom-3 h-14 text-trip-leaf"
    >
      <path
        d="M40 46C42 26 56 12 78 8 74 30 60 44 40 46Z"
        fill="currentColor"
        opacity="0.7"
      />
      <path
        d="M30 48C24 32 28 18 40 6 48 22 44 38 30 48Z"
        fill="currentColor"
        opacity="0.45"
      />
      <path
        d="M41 45C50 32 60 22 74 12M31 47C33 34 36 22 40 9"
        className="stroke-trip-forest"
        strokeWidth="1.5"
        fill="none"
        opacity="0.6"
      />
    </svg>
  );
}
