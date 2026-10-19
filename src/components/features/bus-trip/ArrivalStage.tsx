"use client";

import { BookOpenIcon, RotateCcwIcon, Share2Icon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { ShareDialog } from "@/components/features/share/ShareDialog";
import Image from "@/components/ui/image";
import { ShareCardFrame } from "@/components/ui/journal";
import { BUS_TRIP_BUS_SIDE } from "@/data/bus-trip";
import { pendingCompletion, submitCompletion } from "@/lib/bus-trip-completion";
import { localize } from "@/lib/locale-text";
import type { BusTripEvent, BusTripProgress } from "@/types/bus-trip";

import { ArrivalCertificate, type TicketStatus } from "./ArrivalCertificate";
import { ArrivalPledge } from "./ArrivalPledge";
import { SafeGardenHero } from "./SafeGardenHero";
import type { StageProps } from "./stage-props";
import { TripLeaf, TripSprig } from "./trip-art";
import { TRIP_FONTS } from "./trip-fonts";

const RETRY_MS = 15_000;
const PRIMARY_BUTTON =
  "inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-trip-green px-6 text-base font-bold text-trip-cream shadow-trip transition-[background-color,box-shadow,scale] duration-200 ease-out hover:bg-trip-forest hover:shadow-trip-lift focus-visible:ring-4 focus-visible:ring-trip-green/40 focus-visible:ring-offset-2 focus-visible:ring-offset-trip-cream focus-visible:outline-none active:scale-[0.97]";
const OUTLINE_BUTTON =
  "inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border-2 border-trip-earth/80 bg-trip-card px-6 text-base font-semibold text-trip-earth shadow-trip-soft transition-[background-color,scale] duration-200 ease-out hover:bg-trip-ticket-light focus-visible:ring-4 focus-visible:ring-trip-green/40 focus-visible:outline-none active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100";

/**
 * Asks the server for this ticket's number once, again whenever the phone
 * comes back online, and once more when a pledge is signed later. The ticket
 * id keeps resends from double counting.
 */
function useCompletionSync(
  progress: BusTripProgress,
  onSent: (ticketNo: number, withPledge: boolean) => void,
): TicketStatus {
  const [status, setStatus] = useState<TicketStatus>("pending");
  const done = useRef(onSent);
  useEffect(() => {
    done.current = onSent;
  }, [onSent]);
  const request = pendingCompletion(progress);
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
      if (result.ok) {
        setStatus("pending");
        return done.current(result.ticketNo, Boolean(body.pledge));
      }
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

  return status;
}

/**
 * Stage 4: the safe garden, the certificate and, for web players, a promise
 * written and signed for the TV wall. Field-trip players signed theirs on
 * paper at table 4.
 */
export function ArrivalStage({
  animal,
  species,
  progress,
  locale,
  onUpdate,
  event,
  onPlayAgain,
}: StageProps & { event: BusTripEvent; onPlayAgain: () => void }) {
  const t = useTranslations("busTrip.arrival");
  const tStates = useTranslations("busTrip.states");
  const name = localize(animal, "name", locale);
  const sync = useCompletionSync(progress, (ticketNo, withPledge) => {
    if (ticketNo !== progress.ticketNo || withPledge)
      onUpdate({ ticketNo, ...(withPledge ? { pledgeSent: true } : {}) });
  });
  const status = progress.ticketNo ? null : sync;
  const [sharing, setSharing] = useState(false);
  const certificate = {
    animal,
    name,
    event,
    progress,
    status,
    locale,
    imageUrl: species.sprites.inBus ?? animal.heroImage,
  };

  return (
    <>
      <SafeGardenHero label={t("title")} scene={species.sprites.garden} />
      <CompletionMessage
        name={name}
        image={species.sprites.standing ?? animal.heroImage}
      />

      <ArrivalCertificate {...certificate} />

      <div className="flex flex-col gap-3 font-trip">
        <button
          type="button"
          className={PRIMARY_BUTTON}
          onClick={() => setSharing(true)}
        >
          <Share2Icon aria-hidden className="size-5" />
          {t("share")}
        </button>
        <Link
          href={`/${locale}/animal/${animal.slug}`}
          className={OUTLINE_BUTTON}
        >
          <BookOpenIcon aria-hidden className="size-5 shrink-0" />
          <span className="min-w-0 text-center">
            {tStates("toAnimal", { name })}
          </span>
        </Link>
      </div>

      {progress.via === "game" ? (
        <ArrivalPledge
          name={name}
          pledge={progress.pledge}
          sent={progress.pledgeSent === true}
          status={sync}
          onSign={(pledge) => onUpdate({ pledge, pledgeSent: false })}
        />
      ) : (
        <p className="flex items-start gap-2 rounded-2xl bg-trip-mint px-4 py-3 font-trip text-[15px] leading-relaxed text-trip-forest">
          <TripLeaf tone="forest" className="mt-0.5 size-5 shrink-0" />
          {t("pledgeField")}
        </p>
      )}

      <PlayAgain
        // Starting over before the server has this ticket would drop it;
        // a ticket the server refused for good cannot be lost.
        ready={pendingCompletion(progress) === null || sync === "failed"}
        onPlayAgain={onPlayAgain}
      />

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
            // The dialog portals out of the trip shell, so the faces come along.
            <div className={TRIP_FONTS}>
              <ShareCardFrame
                brand={localize(event, "name", locale)}
                aspect="story"
              >
                <ArrivalCertificate {...certificate} compact />
              </ShareCardFrame>
            </div>
          }
        />
      )}
    </>
  );
}

/** "Vườn an toàn" with the animal's thanks, and the animal beside it. */
function CompletionMessage({ name, image }: { name: string; image: string }) {
  const t = useTranslations("busTrip.arrival");
  const reduced = useReducedMotion();
  return (
    <motion.div
      className="flex items-center gap-4 font-trip text-trip-earth"
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="min-w-0 flex-1">
        <h1 className="relative inline-block font-trip-display text-[2rem] leading-tight font-bold">
          <span className="relative z-10">{t("title")}</span>
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-1 -z-0 h-2.5 -rotate-1 rounded-full bg-trip-ticket"
          />
          <TripLeaf className="absolute -top-1 -right-6 size-5 rotate-12" />
        </h1>
        <p className="mt-2 text-base leading-relaxed text-trip-earth/90">
          {t("lead", { name })}
        </p>
      </div>
      <div className="relative shrink-0">
        <span className="relative block size-20 overflow-hidden rounded-full border-[3px] border-white bg-trip-mint shadow-trip min-[400px]:size-24">
          <Image
            src={image}
            alt=""
            fill
            sizes="96px"
            className="object-cover"
          />
        </span>
        <TripSprig className="absolute -bottom-1 -left-3 w-8" />
      </div>
    </motion.div>
  );
}

function PlayAgain({
  ready,
  onPlayAgain,
}: {
  ready: boolean;
  onPlayAgain: () => void;
}) {
  const t = useTranslations("busTrip.arrival");
  return (
    <div className="relative flex flex-col gap-4 overflow-hidden rounded-[24px] border-2 border-dashed border-trip-earth/35 bg-trip-card p-5 font-trip text-trip-earth">
      <TripSprig className="pointer-events-none absolute -top-1 -right-1 w-12 rotate-180 opacity-70" />
      <div className="flex items-center gap-3">
        <Image
          src={BUS_TRIP_BUS_SIDE.src}
          alt=""
          width={BUS_TRIP_BUS_SIDE.width}
          height={BUS_TRIP_BUS_SIDE.height}
          sizes="96px"
          className="h-auto w-20 shrink-0 min-[400px]:w-24"
        />
        <p className="min-w-0 text-sm leading-relaxed text-trip-earth/85">
          {t("playAgainNote")}
        </p>
      </div>
      <button
        type="button"
        className={OUTLINE_BUTTON}
        disabled={!ready}
        onClick={onPlayAgain}
      >
        <RotateCcwIcon aria-hidden className="size-5" />
        {t("playAgain")}
      </button>
      {!ready && (
        <p role="status" className="text-xs text-trip-muted">
          {t("playAgainWait")}
        </p>
      )}
    </div>
  );
}
