"use client";

import { CheckIcon, Share2Icon, SproutIcon, WifiOffIcon } from "lucide-react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";

import { ShareDialog } from "@/components/features/share/ShareDialog";
import {
  Eyebrow,
  Handwritten,
  JournalHeading,
  PaperCard,
  Polaroid,
  RubberStamp,
  ShareCardFrame,
  StickerButton,
  stickerButton,
  TapeCorners,
} from "@/components/ui/journal";
import { PLEDGE_IDS, type PledgeId } from "@/data/gamification";
import {
  completionRequestOf,
  submitCompletion,
} from "@/lib/bus-trip-completion";
import { hasProgressEvent, progressKeys } from "@/lib/gamification";
import { localize } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import { useUserStore, useUserStoreHydrated } from "@/store/userStore";
import type { BusTripEvent, BusTripProgress } from "@/types/bus-trip";

import { ticketCode } from "./bus-trip-labels";
import type { StageProps } from "./stage-props";

const RETRY_MS = 15_000;

type TicketStatus = "pending" | "offline" | "failed";

/**
 * Asks the server for this ticket's number once, then again whenever the
 * phone comes back online. The ticket id keeps resends from double counting.
 */
function useTicketNumber(
  progress: BusTripProgress,
  pledges: readonly PledgeId[] | null,
  onNumber: (ticketNo: number) => void,
): TicketStatus | null {
  const [status, setStatus] = useState<TicketStatus>("pending");
  const done = useRef(onNumber);
  useEffect(() => {
    done.current = onNumber;
  }, [onNumber]);
  // Wait for the Passport (`pledges` is null until it loads). Once the ticket
  // has its number, only a pledge change is worth sending again.
  const request =
    pledges === null || (progress.ticketNo && pledges.length === 0)
      ? null
      : completionRequestOf(progress, pledges);
  const key = request ? JSON.stringify(request) : null;

  useEffect(() => {
    if (!key) return;
    const body = JSON.parse(key) as Parameters<typeof submitCompletion>[0];
    let cancelled = false;
    let timer: number | undefined;
    let sending = false;
    const send = async () => {
      if (sending || cancelled) return;
      sending = true;
      window.clearTimeout(timer);
      const result = await submitCompletion(body);
      sending = false;
      if (cancelled) return;
      if (result.ok) return done.current(result.ticketNo);
      if (!result.retry) return setStatus("failed");
      setStatus("offline");
      timer = window.setTimeout(send, RETRY_MS);
    };
    void send();
    window.addEventListener("online", send);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("online", send);
    };
  }, [key]);

  return progress.ticketNo ? null : status;
}

/** Stage 4: the safe garden, the certificate and a promise to take home. */
export function ArrivalStage({
  animal,
  species,
  progress,
  locale,
  onUpdate,
  event,
}: StageProps & { event: BusTripEvent }) {
  const t = useTranslations("busTrip.arrival");
  const tStates = useTranslations("busTrip.states");
  const name = localize(animal, "name", locale);
  const hydrated = useUserStoreHydrated();
  const events = useUserStore((state) => state.events);
  const pledges = useMemo(
    () =>
      hydrated
        ? PLEDGE_IDS.filter((pledge) =>
            hasProgressEvent(events, () => progressKeys.pledge(pledge)),
          )
        : null,
    [hydrated, events],
  );
  const status = useTicketNumber(progress, pledges, (ticketNo) => {
    if (ticketNo !== progress.ticketNo) onUpdate({ ticketNo });
  });
  const [sharing, setSharing] = useState(false);

  return (
    <>
      <div className="relative h-40 overflow-hidden rounded-2xl border-2 border-ink bg-primary/15 sm:h-52">
        {species.sprites.garden ? (
          <Image
            src={species.sprites.garden}
            alt=""
            fill
            sizes="(min-width: 672px) 672px, 100vw"
            className="object-cover"
          />
        ) : (
          <SproutIcon
            aria-hidden
            className="absolute inset-0 m-auto size-20 text-primary"
          />
        )}
      </div>
      <JournalHeading level={1}>{t("title")}</JournalHeading>
      <Handwritten size="lg">{t("lead", { name })}</Handwritten>

      <Certificate
        animal={animal}
        name={name}
        event={event}
        progress={progress}
        status={status}
        locale={locale}
        imageUrl={species.sprites.inBus ?? animal.heroImage}
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <StickerButton
          tone="primary"
          size="lg"
          className="min-h-12"
          onClick={() => setSharing(true)}
        >
          <Share2Icon aria-hidden className="size-5" />
          {t("share")}
        </StickerButton>
        <Link
          href={`/${locale}/animal/${animal.slug}`}
          className={cn(stickerButton({ size: "lg" }), "min-h-12")}
        >
          {tStates("toAnimal", { name })}
        </Link>
      </div>

      <Pledges />

      {sharing && (
        <ShareDialog
          open
          onOpenChange={(open) => !open && setSharing(false)}
          title={t("share")}
          payload={{
            url: `${window.location.origin}/${locale}/animal/${animal.slug}`,
            title: localize(event, "name", locale),
            text: t("shareText", { name }),
          }}
          downloadName={`chuyen-xe-${animal.slug}`}
          card={
            <ShareCardFrame
              brand={localize(event, "name", locale)}
              aspect="portrait"
            >
              <Certificate
                animal={animal}
                name={name}
                event={event}
                progress={progress}
                status={status}
                locale={locale}
                imageUrl={species.sprites.inBus ?? animal.heroImage}
                compact
              />
            </ShareCardFrame>
          }
        />
      )}
    </>
  );
}

function Certificate({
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
  const [date] = useState(() =>
    new Date().toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB"),
  );
  const [cardScope, animateCard] = useAnimate();
  return (
    <div ref={cardScope} className={cn(compact && "mt-3 flex flex-1")}>
      <PaperCard
        className={cn(
          "flex flex-col items-center gap-3 text-center",
          compact ? "flex-1 justify-center p-4" : "p-6 sm:p-8",
        )}
      >
        {!compact && <TapeCorners />}
        <Eyebrow>{t("certificate")}</Eyebrow>
        <p className="font-display text-lg font-bold">
          {localize(event, "name", locale)}
        </p>
        <p className="text-sm">{t("certifies")}</p>
        <p className="font-mono text-xl font-bold" aria-live="polite">
          {progress.ticketNo
            ? t("ticketNo", { number: progress.ticketNo })
            : ticketCode(progress.ticketId)}
        </p>
        {status === "pending" && (
          <p className="text-xs text-ink/70">{t("ticketPending")}</p>
        )}
        {status === "offline" && (
          <p className="flex items-center gap-1 text-xs text-ink/70">
            <WifiOffIcon aria-hidden className="size-3.5" />
            {t("ticketOffline")}
          </p>
        )}
        <p>{t("body", { name })}</p>
        <div className="relative">
          <Polaroid
            size="sm"
            aspect="aspect-square"
            className={cn("rotate-2", compact ? "w-28" : "w-40")}
            caption={name}
          >
            <Image
              src={imageUrl}
              alt={name}
              fill
              sizes="160px"
              className="object-cover"
            />
          </Polaroid>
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
        <p className="font-semibold">
          {progress.via === "game"
            ? t("score", { score: progress.score ?? 0 })
            : t("field")}
        </p>
        <p className="text-xs text-ink/70 italic">
          {animal.scientificName} · {date}
        </p>
      </PaperCard>
    </div>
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
        { duration: 0.45, delay: 0.7, ease: "easeIn" },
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
    <div ref={scope} className="absolute -right-10 -bottom-4 size-20">
      {shown && (
        <motion.div
          initial={play ? { scale: 1.35, opacity: 0, rotate: -6 } : false}
          animate={{ scale: 1, opacity: 1, rotate: -12 }}
          transition={{ duration: 0.15 }}
        >
          <RubberStamp size="lg">
            <CheckIcon aria-hidden className="size-5" />
            <span className="px-1 text-[0.6rem] leading-tight font-bold uppercase">
              {label}
            </span>
          </RubberStamp>
        </motion.div>
      )}
      {inked && play && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full border-4 border-stamp"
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
          <span className="size-7 rounded-full border-2 border-ink bg-amber-700" />
          <span className="h-9 w-4 border-x-2 border-ink bg-amber-600" />
          <span className="h-7 w-24 rounded-md border-2 border-ink bg-amber-800" />
          <span className="h-2 w-22 rounded-b-md bg-stamp" />
        </motion.div>
      )}
    </div>
  );
}

function Pledges() {
  const t = useTranslations("busTrip.arrival");
  const tPledges = useTranslations("landing.pledges");
  const hydrated = useUserStoreHydrated();
  const events = useUserStore((state) => state.events);
  const makePledge = useUserStore((state) => state.makePledge);
  const promised = (pledge: PledgeId) =>
    hydrated && hasProgressEvent(events, () => progressKeys.pledge(pledge));

  return (
    <section aria-labelledby="bus-trip-pledges" className="flex flex-col gap-3">
      <JournalHeading id="bus-trip-pledges" size="small">
        {t("pledgeTitle")}
      </JournalHeading>
      <ul className="grid gap-3">
        {PLEDGE_IDS.map((pledge) => {
          const done = promised(pledge);
          return (
            <li key={pledge}>
              <button
                type="button"
                aria-pressed={done}
                onClick={() => makePledge(pledge)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors",
                  done
                    ? "border-primary bg-primary/10"
                    : "border-ink bg-paper-card hover:bg-tape/40",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink",
                    done && "bg-primary text-primary-foreground",
                  )}
                >
                  {done && <CheckIcon aria-hidden className="size-4" />}
                </span>
                <span className="flex flex-col gap-1">
                  <span className="font-semibold">
                    {tPledges(`${pledge}.title`)}
                  </span>
                  <span className="text-sm text-ink/75">
                    {tPledges(`${pledge}.body`)}
                  </span>
                  {done && (
                    <span className="text-xs font-semibold text-primary">
                      {t("pledgeDone")}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
