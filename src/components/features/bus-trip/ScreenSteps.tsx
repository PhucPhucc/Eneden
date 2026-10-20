"use client";

import {
  CheckIcon,
  ChevronRightIcon,
  HouseIcon,
  PenLineIcon,
  QrCodeIcon,
  TicketIcon,
  UtensilsIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, useEffect, useState } from "react";

import { cn } from "@/lib/utils";

const STEPS = [
  { key: "scan", icon: QrCodeIcon },
  { key: "draw", icon: TicketIcon },
  { key: "home", icon: HouseIcon },
  { key: "food", icon: UtensilsIcon },
  { key: "pledge", icon: PenLineIcon },
] as const;

/** Each step's own colour while it waits its turn. */
const STEP_TONE = [
  "bg-trip-mint text-trip-forest",
  "bg-trip-sun/45 text-trip-earth",
  "bg-trip-river/60 text-trip-forest",
  "bg-trip-bronze/45 text-trip-earth",
  "bg-trip-berry/15 text-trip-berry",
];

/** Time each step stays lit while the stepper walks through the trip. */
const STEP_MS = 3500;

/**
 * How to join, as a five-step trail. With no one player to follow, the
 * active step walks the trail on a loop so passers-by can read it in order.
 */
export function ScreenSteps({ className }: { className?: string }) {
  const t = useTranslations("busTrip.screen");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(
      () => setActive((value) => (value + 1) % STEPS.length),
      STEP_MS,
    );
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      className={cn(
        "flex flex-col gap-3 rounded-3xl bg-trip-card px-6 py-4 shadow-trip ring-1 ring-trip-earth/8 lg:flex-row lg:items-center lg:gap-6",
        className,
      )}
    >
      <h2 className="shrink-0 font-trip-display text-[1.75rem] leading-none font-extrabold text-balance text-trip-forest lg:w-44">
        {t("steps.title")}
      </h2>
      <ol className="grid flex-1 grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-3 lg:flex lg:items-center lg:gap-0">
        {STEPS.map(({ key, icon: Icon }, index) => {
          const done = index < active;
          const current = index === active;
          return (
            <Fragment key={key}>
              <li
                aria-current={current ? "step" : undefined}
                className="flex min-w-0 items-center"
              >
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    className={cn(
                      "relative grid size-12 shrink-0 place-items-center rounded-full transition duration-500 ease-out",
                      current
                        ? "scale-110 bg-trip-sun text-trip-earth shadow-trip-lift ring-4 ring-trip-sun/40"
                        : done
                          ? "bg-trip-forest text-trip-cream"
                          : STEP_TONE[index],
                    )}
                  >
                    <Icon aria-hidden className="size-6" strokeWidth={2.25} />
                    {done && (
                      <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-trip-berry text-white ring-2 ring-trip-card">
                        <CheckIcon
                          aria-hidden
                          className="size-3"
                          strokeWidth={3.5}
                        />
                      </span>
                    )}
                  </span>
                  <span
                    className={cn(
                      "min-w-0 text-[1.05rem] leading-snug font-semibold text-balance transition-colors",
                      current
                        ? "font-bold text-trip-forest"
                        : "text-trip-earth/80",
                    )}
                  >
                    {t(`steps.${key}`)}
                  </span>
                </span>
              </li>
              {/* Connectors take the leftover width, so every gap is the same. */}
              {index < STEPS.length - 1 && (
                <li
                  aria-hidden
                  className="mx-3 hidden min-w-10 flex-1 items-center text-trip-berry/70 lg:flex"
                >
                  <span className="flex-1 border-t-[3px] border-dotted border-current" />
                  <ChevronRightIcon
                    className="-ml-1 size-5 shrink-0"
                    strokeWidth={3}
                  />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </section>
  );
}
