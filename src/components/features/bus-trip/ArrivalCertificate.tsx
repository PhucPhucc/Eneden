"use client";

import {
  CalendarDaysIcon,
  CheckIcon,
  MapPinnedIcon,
  SparkleIcon,
  StarIcon,
  WifiOffIcon,
} from "lucide-react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import Image from "@/components/ui/image";
import { RubberStamp } from "@/components/ui/journal";
import { localize } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { BusTripEvent, BusTripProgress } from "@/types/bus-trip";

import { ticketCode } from "./bus-trip-labels";
import { TicketNotch } from "./DrawTicket";
import type { StageProps } from "./stage-props";
import { TripSprig } from "./trip-art";

export type TicketStatus = "pending" | "offline" | "failed";

/** Ivory card stock with a faint dot grain; survives the PNG export. */
const PARCHMENT =
  "bg-trip-card bg-[radial-gradient(120%_70%_at_50%_0%,rgb(255_226_154/0.28),transparent_60%),radial-gradient(rgb(73_48_31/0.07)_1px,transparent_1.3px)] bg-size-[100%_100%,14px_14px]";

/**
 * The passenger's certificate: trip name, the golden ticket number, the
 * animal's photo under a "completed" seal, and the score or field-trip line.
 * `compact` is the copy inside the share card: no entrance, no ceremony.
 */
export function ArrivalCertificate({
  animal,
  name,
  event,
  progress,
  status,
  locale,
  imageUrl,
  compact = false,
}: {
  animal: StageProps["animal"];
  name: string;
  event: BusTripEvent;
  progress: BusTripProgress;
  status: TicketStatus | null;
  locale: string;
  imageUrl: string;
  compact?: boolean;
}) {
  const t = useTranslations("busTrip.arrival");
  const reduced = useReducedMotion();
  const [date] = useState(() =>
    new Date().toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB"),
  );
  const [cardScope, animateCard] = useAnimate();
  const entrance = !compact && !reduced;
  return (
    <motion.div
      ref={cardScope}
      className={cn("font-trip text-trip-earth", compact && "mt-3 flex flex-1")}
      initial={entrance ? { opacity: 0, y: 28, rotate: -1.5 } : false}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ type: "spring", stiffness: 160, damping: 20, delay: 0.2 }}
    >
      <article
        className={cn(
          "relative flex flex-col items-center rounded-[26px] border-[1.5px] border-trip-earth/70 text-center shadow-trip",
          PARCHMENT,
          compact
            ? "flex-1 justify-center gap-2 px-4 py-5 text-sm"
            : "gap-3 px-5 pt-7 pb-6 sm:px-8",
        )}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-2 rounded-[20px] border-2 border-dashed border-trip-line"
        />
        <TripSprig className="pointer-events-none absolute top-2.5 left-2.5 w-9 -scale-y-100 rotate-90 opacity-90" />
        <TripSprig className="pointer-events-none absolute right-2.5 bottom-2.5 w-9 -rotate-90 opacity-90" />

        <header className="relative flex flex-col items-center gap-1">
          <p className="text-[0.72rem] font-extrabold tracking-[0.24em] text-trip-rust uppercase">
            {t("certificate")}
          </p>
          <p
            className={cn(
              "font-trip-display leading-tight font-bold text-balance",
              compact ? "text-xl" : "text-[1.7rem]",
            )}
          >
            {localize(event, "name", locale)}
          </p>
          <p className="text-sm text-trip-muted">{t("certifies")}</p>
        </header>

        <div className="relative my-1">
          <p
            className="relative rounded-xl border-2 border-trip-earth bg-trip-ticket bg-[radial-gradient(120%_80%_at_25%_10%,rgb(255_250_225/0.75),transparent_60%)] px-7 py-2 text-xl font-extrabold tracking-wide tabular-nums shadow-trip-soft"
            aria-live="polite"
          >
            {progress.ticketNo
              ? t("ticketNo", { number: progress.ticketNo })
              : ticketCode(progress.ticketId)}
            <TicketNotch side="left" className="bg-trip-card" />
            <TicketNotch side="right" className="bg-trip-card" />
          </p>
          {progress.ticketNo && (
            <>
              <SparkleIcon
                aria-hidden
                className="absolute -top-3 -right-4 size-5 fill-trip-sun text-trip-amber motion-safe:animate-trip-breathe"
              />
              <SparkleIcon
                aria-hidden
                className="absolute -bottom-2 -left-4 size-3.5 fill-trip-sun text-trip-amber motion-safe:animate-trip-breathe [animation-delay:-1.1s]"
              />
            </>
          )}
        </div>
        {status === "pending" && (
          <p role="status" className="text-xs text-trip-muted">
            {t("ticketPending")}
          </p>
        )}
        {status === "offline" && (
          <p
            role="status"
            className="flex items-center gap-1 text-xs text-trip-muted"
          >
            <WifiOffIcon aria-hidden className="size-3.5 shrink-0" />
            {t("ticketOffline")}
          </p>
        )}

        <p
          className={cn(
            "max-w-[30ch] text-pretty",
            compact ? "text-sm" : "text-[15px] leading-relaxed",
          )}
        >
          {t("body", { name })}
        </p>

        <div className={cn("relative", compact ? "my-1" : "my-2")}>
          <figure
            className={cn(
              "rotate-2 rounded-2xl bg-white p-2 pb-0 shadow-trip ring-1 ring-trip-earth/10",
              compact ? "w-28" : "w-40",
            )}
          >
            <div className="relative aspect-square overflow-hidden rounded-xl bg-trip-mint">
              <Image
                src={imageUrl}
                alt=""
                fill
                sizes="160px"
                className="object-cover"
              />
            </div>
            <figcaption className="truncate px-1 py-1.5 font-trip-display text-base font-bold">
              {name}
            </figcaption>
          </figure>
          <ApprovalStamp
            label={t("stamp")}
            ceremony={!compact}
            onImpact={() =>
              void animateCard(
                cardScope.current,
                { x: [0, -6, 6, -3, 0], rotate: [0, -0.8, 0.8, 0] },
                { duration: 0.35 },
              )
            }
          />
        </div>

        <p className="inline-flex items-center gap-1.5 rounded-full bg-trip-mint px-3.5 py-1.5 font-bold text-trip-forest">
          {progress.via === "game" ? (
            <>
              <StarIcon
                aria-hidden
                className="size-4 shrink-0 fill-trip-sun text-trip-amber"
              />
              {t("score", { score: progress.score ?? 0 })}
            </>
          ) : (
            <>
              <MapPinnedIcon aria-hidden className="size-4 shrink-0" />
              {t("field")}
            </>
          )}
        </p>

        {/* The 9:16 share card has no room for the two boxes. */}
        {compact ? (
          <p className="text-xs text-trip-muted">
            <span className="italic">{animal.scientificName}</span> · {date}
          </p>
        ) : (
          <dl className="grid w-full gap-2 border-t-2 border-dashed border-trip-line pt-3 text-left min-[380px]:grid-cols-2">
            <div className="min-w-0 rounded-xl bg-trip-cream/80 px-3 py-2">
              <dt className="text-[0.68rem] font-bold tracking-wider text-trip-muted uppercase">
                {t("scientificLabel")}
              </dt>
              <dd className="text-sm break-words italic">
                {animal.scientificName}
              </dd>
            </div>
            <div className="min-w-0 rounded-xl bg-trip-cream/80 px-3 py-2">
              <dt className="text-[0.68rem] font-bold tracking-wider text-trip-muted uppercase">
                {t("dateLabel")}
              </dt>
              <dd className="flex items-center gap-1.5 text-sm tabular-nums">
                <CalendarDaysIcon
                  aria-hidden
                  className="size-3.5 shrink-0 text-trip-leaf"
                />
                {date}
              </dd>
            </div>
          </dl>
        )}
      </article>
    </motion.div>
  );
}

const STAMP_DROP = 260;

/**
 * The "ĐÃ HOÀN THÀNH" seal. With `ceremony`, a wooden rubber stamp drops onto
 * the certificate, the ink lands with a splash on impact and the stamp lifts
 * away; reduced motion (and the share card) just shows the seal.
 */
function ApprovalStamp({
  label,
  ceremony,
  onImpact,
}: {
  label: string;
  ceremony: boolean;
  onImpact: () => void;
}) {
  const reduced = useReducedMotion();
  const play = ceremony && !reduced;
  const [inked, setInked] = useState(false);
  // Without the ceremony the seal is simply there.
  const shown = inked || !play;
  const [scope, animate] = useAnimate();
  const impact = useRef(onImpact);
  useEffect(() => {
    impact.current = onImpact;
  }, [onImpact]);

  useEffect(() => {
    if (!play) return;
    let cancelled = false;
    const run = async () => {
      await animate(
        "[data-stamp-tool]",
        { y: [-STAMP_DROP, 0], opacity: [0, 1] },
        { duration: 0.45, delay: 0.9, ease: "easeIn" },
      );
      if (cancelled) return;
      setInked(true);
      impact.current();
      navigator.vibrate?.(40);
      await animate(
        "[data-stamp-tool]",
        { scaleY: [1, 0.85, 1] },
        { duration: 0.2 },
      );
      await animate(
        "[data-stamp-tool]",
        { y: -STAMP_DROP, opacity: 0 },
        { duration: 0.45, delay: 0.25, ease: "easeOut" },
      );
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [play, animate]);

  return (
    <div ref={scope} className="absolute -right-11 bottom-7 size-20">
      {shown && (
        <motion.div
          initial={play ? { scale: 1.35, opacity: 0, rotate: -6 } : false}
          animate={{ scale: 1, opacity: 1, rotate: -12 }}
          transition={{ duration: 0.15 }}
        >
          <RubberStamp size="lg" className="border-trip-rust text-trip-rust">
            <CheckIcon aria-hidden className="size-5" strokeWidth={3} />
            <span className="px-1 text-[0.6rem] leading-tight font-extrabold uppercase">
              {label}
            </span>
          </RubberStamp>
        </motion.div>
      )}
      {inked && play && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full border-4 border-trip-rust"
          initial={{ scale: 0.9, opacity: 0.7 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      )}
      {play && (
        <motion.div
          data-stamp-tool
          aria-hidden
          initial={{ y: -STAMP_DROP, opacity: 0 }}
          style={{ originY: 1 }}
          className="pointer-events-none absolute -top-6 left-1/2 z-10 -ml-12 flex w-24 flex-col items-center drop-shadow-lg"
        >
          <span className="size-7 rounded-full border-2 border-trip-earth bg-amber-700" />
          <span className="h-9 w-4 border-x-2 border-trip-earth bg-amber-600" />
          <span className="h-7 w-24 rounded-md border-2 border-trip-earth bg-amber-800" />
          <span className="h-2 w-22 rounded-b-md bg-trip-rust" />
        </motion.div>
      )}
    </div>
  );
}
