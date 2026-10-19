"use client";

import {
  BusIcon,
  CircleHelpIcon,
  MapPinnedIcon,
  MessageCircleIcon,
  StampIcon,
  XIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DASHED_RULE,
  IconBadge,
  JOURNAL_OVERLAY,
  journalHeading,
  paperCard,
  StickerButton,
  stickerIconButton,
} from "@/components/ui/journal";
import { BUS_TRIP_ROAD } from "@/data/bus-trip";
import { cn } from "@/lib/utils";
import type { BusTripStage } from "@/types/bus-trip";

const STEPS = [
  { stage: "ticket", icon: MessageCircleIcon },
  { stage: "stop", icon: MapPinnedIcon },
  { stage: "road", icon: BusIcon },
  { stage: "arrival", icon: StampIcon },
] as const satisfies readonly { stage: BusTripStage; icon: unknown }[];

/** Set once the guide has been closed, so it only opens by itself once. */
const SEEN_KEY = "eneden.busTrip.guideSeen";

function hasSeenGuide() {
  try {
    return window.localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markGuideSeen() {
  try {
    window.localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Private mode: the guide just opens again next visit.
  }
}

/**
 * "How to play" button plus the four-stage guide it opens. Opens by itself
 * on a player's first visit; the current stage is highlighted.
 */
export function BusTripGuide({ stage }: { stage: BusTripStage }) {
  const t = useTranslations("busTrip.guide");
  // Only rendered in the browser (after the event query), so storage is readable.
  const [open, setOpen] = useState(() => !hasSeenGuide());

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) markGuideSeen();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-trip-earth/80 bg-trip-card px-3.5 font-trip text-sm font-semibold text-trip-earth shadow-trip-soft transition-[background-color,scale] duration-200 ease-out hover:bg-trip-ticket-light focus-visible:ring-4 focus-visible:ring-trip-green/45 focus-visible:outline-none active:scale-[0.97]"
      >
        <CircleHelpIcon aria-hidden className="size-4.5" strokeWidth={2.2} />
        {t("open")}
      </button>
      <DialogContent
        showCloseButton={false}
        className={cn(
          paperCard(),
          // paperCard is `relative`; keep the dialog pinned to the viewport.
          "fixed max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto bg-paper p-0",
        )}
        overlayClassName={JOURNAL_OVERLAY}
      >
        <div
          className={cn(
            "flex items-start justify-between gap-4 border-b-2 px-5 py-4",
            DASHED_RULE,
          )}
        >
          <div className="flex items-center gap-3">
            <IconBadge
              icon={CircleHelpIcon}
              size="sm"
              tilt
              className="rounded-xl"
            />
            <div>
              <DialogTitle className={journalHeading({ size: "card" })}>
                {t("title")}
              </DialogTitle>
              <DialogDescription className="text-sm text-ink/70">
                {t("lead")}
              </DialogDescription>
            </div>
          </div>
          <DialogClose
            aria-label={t("close")}
            className={stickerIconButton({ size: "sm", raised: false })}
          >
            <XIcon className="size-4" aria-hidden />
          </DialogClose>
        </div>

        <ol className="flex flex-col gap-3 p-5">
          {STEPS.map(({ stage: step, icon: Icon }, index) => {
            const current = step === stage;
            return (
              <li
                key={step}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "flex gap-3 rounded-2xl border-2 p-3",
                  current
                    ? "border-ink bg-tape/40"
                    : "border-dashed border-paper-edge bg-paper-card",
                )}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-paper-card">
                  <Icon aria-hidden className="size-4" />
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-xs font-bold tracking-wide text-ink/60 uppercase">
                    {t("stage", { number: index + 1 })}
                    {current && ` · ${t("here")}`}
                  </p>
                  <h3 className="font-bold text-ink">
                    {t(`steps.${step}.title`)}
                  </h3>
                  <p className="text-sm text-ink/80">
                    {t(`steps.${step}.body`, {
                      seconds: BUS_TRIP_ROAD.durationSeconds,
                    })}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-col gap-4 px-5 pb-5">
          <p className="rounded-2xl border-2 border-dashed border-paper-edge bg-paper-card p-3 text-sm text-ink/80">
            {t("field")}
          </p>
          <p className="text-xs text-ink/60">{t("saved")}</p>
          <DialogClose asChild>
            <StickerButton type="button" tone="primary" className="self-end">
              {t("start")}
            </StickerButton>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
