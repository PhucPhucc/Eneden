import { CheckIcon, MapPinIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const STAGES = 4;

/**
 * Top of every stage: the trip's paper label, the stage counter with one dot
 * per stage, and a slot on the right for the guide button.
 */
export function TripHeader({
  current,
  complete = false,
  action,
}: {
  /** 1-based stage number. */
  current: number;
  /** The trip is finished: every dot reads as done, the last one included. */
  complete?: boolean;
  action?: ReactNode;
}) {
  const t = useTranslations("busTrip");
  return (
    <div className="flex items-start justify-between gap-3 font-trip">
      <div className="flex min-w-0 flex-col items-start gap-2">
        <p className="inline-flex -rotate-1 items-center gap-1.5 rounded-lg bg-trip-card px-2.5 py-1 text-[0.7rem] font-bold tracking-[0.12em] text-trip-earth uppercase shadow-trip-soft ring-1 ring-trip-earth/10">
          <MapPinIcon
            aria-hidden
            className="size-3.5 text-trip-rust"
            strokeWidth={2.4}
          />
          {t("eyebrow")}
        </p>
        <div className="inline-flex items-center gap-2.5 rounded-full bg-trip-card/80 py-1 pr-3 pl-3.5 whitespace-nowrap ring-1 ring-trip-earth/12">
          <span className="text-sm font-semibold text-trip-earth tabular-nums">
            {t("stageLabel", { current })}
          </span>
          {complete && (
            <CheckIcon
              aria-hidden
              className="-mx-1 size-3.5 text-trip-green"
              strokeWidth={3}
            />
          )}
          <span aria-hidden className="flex items-center gap-1">
            {Array.from({ length: STAGES }, (_, index) => (
              <span
                key={index}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  complete
                    ? "w-3 bg-trip-green"
                    : index + 1 === current
                      ? "w-4 bg-trip-green"
                      : index + 1 < current
                        ? "w-2 bg-trip-green"
                        : "w-2 bg-trip-banner ring-1 ring-trip-earth/15",
                )}
              />
            ))}
          </span>
        </div>
      </div>
      {action}
    </div>
  );
}
