"use client";

import {
  CheckIcon,
  PenLineIcon,
  RotateCcwIcon,
  Share2Icon,
  SproutIcon,
  WifiOffIcon,
} from "lucide-react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";

import { ShareDialog } from "@/components/features/share/ShareDialog";
import Image from "@/components/ui/image";
import {
  DASHED_RULE,
  Eyebrow,
  Handwritten,
  handwritten,
  JournalHeading,
  PaperCard,
  Polaroid,
  RubberStamp,
  ShareCardFrame,
  StickerButton,
  stickerButton,
  Tape,
  TapeCorners,
} from "@/components/ui/journal";
import {
  normalizePledge,
  PLEDGE_NAME_MAX,
  PLEDGE_TEXT_MAX,
} from "@/lib/bus-trip";
import { pendingCompletion, submitCompletion } from "@/lib/bus-trip-completion";
import { localize } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type {
  BusTripEvent,
  BusTripPledge,
  BusTripProgress,
} from "@/types/bus-trip";

import { ticketCode } from "./bus-trip-labels";
import type { StageProps } from "./stage-props";

const RETRY_MS = 15_000;
const FIELD =
  "mt-2 w-full rounded-xl border-2 border-ink bg-paper px-4 py-3 font-normal text-ink outline-none transition-colors placeholder:text-ink/50 focus:border-primary focus:ring-2 focus:ring-ring";

type TicketStatus = "pending" | "offline" | "failed";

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

      {progress.via === "game" ? (
        <PledgeCard
          name={name}
          pledge={progress.pledge}
          sent={progress.pledgeSent === true}
          status={sync}
          onSign={(pledge) => onUpdate({ pledge, pledgeSent: false })}
        />
      ) : (
        <Handwritten tone="muted">{t("pledgeField")}</Handwritten>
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
            <ShareCardFrame
              brand={localize(event, "name", locale)}
              aspect="story"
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
          "flex flex-col items-center text-center",
          compact
            ? "flex-1 justify-center gap-2 p-4 text-sm"
            : "gap-3 p-6 sm:p-8",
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

function PlayAgain({
  ready,
  onPlayAgain,
}: {
  ready: boolean;
  onPlayAgain: () => void;
}) {
  const t = useTranslations("busTrip.arrival");
  return (
    <PaperCard
      variant="dashed"
      radius="2xl"
      className="flex flex-col items-start gap-3 p-4"
    >
      <p className="text-sm text-ink/80">{t("playAgainNote")}</p>
      <StickerButton size="lg" disabled={!ready} onClick={onPlayAgain}>
        <RotateCcwIcon aria-hidden className="size-5" />
        {t("playAgain")}
      </StickerButton>
      {!ready && (
        <p role="status" className="text-xs text-ink/60">
          {t("playAgainWait")}
        </p>
      )}
    </PaperCard>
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

/**
 * The web version of the paper pledge card: the player writes a promise in
 * their own words and signs it. Signed is final, like ink.
 */
function PledgeCard({
  name,
  pledge,
  sent,
  status,
  onSign,
}: {
  name: string;
  pledge?: BusTripPledge;
  sent: boolean;
  status: TicketStatus;
  onSign: (pledge: BusTripPledge) => void;
}) {
  const t = useTranslations("busTrip.arrival");
  const id = useId();
  const [text, setText] = useState("");
  const [signature, setSignature] = useState("");
  const draft = normalizePledge({ text, name: signature });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (draft) onSign(draft);
  };

  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-3">
      <JournalHeading id={`${id}-title`} size="small">
        {t("pledgeTitle")}
      </JournalHeading>
      {pledge ? (
        <PaperCard className="relative flex flex-col gap-4 p-6 pt-8">
          <Tape className="absolute -top-3 left-1/2 -translate-x-1/2 -rotate-2" />
          <p className={cn(handwritten({ size: "lg" }), "break-words")}>
            {t("pledgeQuote", { text: pledge.text })}
          </p>
          <p
            className={cn(
              handwritten({ size: "lg" }),
              "self-end border-t-2 pt-1 break-all",
              DASHED_RULE,
            )}
          >
            {t("signedBy", { name: pledge.name })}
          </p>
          <p
            className="flex items-center gap-1 text-xs text-ink/70"
            aria-live="polite"
          >
            {sent ? (
              <>
                <CheckIcon aria-hidden className="size-3.5 text-primary" />
                {t("pledgeSent")}
              </>
            ) : status === "offline" ? (
              <>
                <WifiOffIcon aria-hidden className="size-3.5" />
                {t("pledgeOffline")}
              </>
            ) : status === "pending" ? (
              t("pledgeSending")
            ) : null}
          </p>
        </PaperCard>
      ) : (
        <PaperCard className="p-5 sm:p-6">
          <form onSubmit={submit} className="flex flex-col gap-4">
            <p className="text-sm text-ink/80">{t("pledgeLead", { name })}</p>
            <label className="text-sm font-semibold text-ink">
              {t("pledgeLabel")}
              <textarea
                className={cn(FIELD, "min-h-28 resize-y", handwritten())}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder={t("pledgePlaceholder")}
                maxLength={PLEDGE_TEXT_MAX}
                required
                aria-describedby={`${id}-count`}
              />
              <span
                id={`${id}-count`}
                className="mt-1 block text-right text-xs font-normal text-ink/60"
              >
                {t("pledgeCount", {
                  count: text.length,
                  max: PLEDGE_TEXT_MAX,
                })}
              </span>
            </label>
            <label className="text-sm font-semibold text-ink">
              {t("signLabel")}
              <input
                className={cn(FIELD, handwritten())}
                value={signature}
                onChange={(event) => setSignature(event.target.value)}
                placeholder={t("signPlaceholder")}
                maxLength={PLEDGE_NAME_MAX}
                autoComplete="name"
                required
              />
            </label>
            <p className="text-xs text-ink/70">{t("signHint")}</p>
            <StickerButton
              type="submit"
              tone="primary"
              size="lg"
              className="min-h-12"
              disabled={!draft}
            >
              <PenLineIcon aria-hidden className="size-5" />
              {t("sign")}
            </StickerButton>
          </form>
        </PaperCard>
      )}
    </section>
  );
}
