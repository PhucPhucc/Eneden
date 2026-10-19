"use client";

import {
  BusIcon,
  CheckIcon,
  ExpandIcon,
  TrophyIcon,
  Volume2Icon,
  VolumeXIcon,
  WifiOffIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { renderSVG } from "uqr";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import Image from "@/components/ui/image";
import {
  Chip,
  DASHED_RULE,
  Eyebrow,
  Handwritten,
  IconBadge,
  JOURNAL_OVERLAY,
  JournalHeading,
  JournalPage,
  PaperCard,
  Polaroid,
  RubberStamp,
  stampSlam,
  StickerIconButton,
  TapeCorners,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";
import {
  BUS_TRIP_BUS_SIDE,
  BUS_TRIP_DEFAULT_EVENT_CODE,
  BUS_TRIP_EVENT_PARAM,
} from "@/data/bus-trip";
import { MEKONG_DELTA_PROVINCE_NAMES } from "@/data/mekong-delta";
import { provinceGeo } from "@/data/province-geo";
import {
  type CompletionRecord,
  type LeaderboardEntry,
  newArrivals,
  rankLeaderboard,
  wallOrder,
} from "@/lib/bus-trip-completion";
import { type BusTripLive, subscribeBusTripLive } from "@/lib/bus-trip-live";
import { pointAlong, projectProvinces } from "@/lib/bus-trip-map";
import { localize } from "@/lib/locale-text";
import { useAnimalsBySlug, useBusTrip } from "@/lib/queries";
import { siteUrl } from "@/lib/social-share";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";
import type { BusTripChatEntry } from "@/types/bus-trip";

import { provinceLabel } from "./bus-trip-labels";

const SPOTLIGHT_MS = 4000;
const IDLE_MS = 45_000;
const IDLE_CARD_MS = 12_000;
/** How long the latest arrival stays highlighted on the wall and leaderboard. */
const HIGHLIGHT_MS = 60_000;
const LEADERBOARD_ROWS = 5;
/** Arrivals for the bus to drive the whole delta once. */
const LAP = 30;
const MAP_WIDTH = 600;
/** North-west to the southern tip, so the bus snakes down the delta. */
const ROUTE = [
  "An Giang",
  "Đồng Tháp",
  "Vĩnh Long",
  "Cần Thơ",
  "Cà Mau",
] as const;
const ROUTE_SLUG: Record<(typeof ROUTE)[number], string> = {
  "An Giang": "an-giang",
  "Đồng Tháp": "dong-thap",
  "Vĩnh Long": "vinh-long",
  "Cần Thơ": "can-tho",
  "Cà Mau": "ca-mau",
};

/** Keeps the laptop screen on while the TV page is visible. */
function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    const request = async () => {
      try {
        if (document.visibilityState === "visible")
          lock = await navigator.wakeLock?.request("screen");
      } catch {
        // Unsupported or refused (battery saver): the screen may dim.
      }
    };
    void request();
    document.addEventListener("visibilitychange", request);
    return () => {
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, []);
}

/** Short two-note chime from WebAudio, so no sound file is needed. */
function chime(context: AudioContext) {
  const now = context.currentTime;
  [660, 990].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = "triangle";
    gain.gain.setValueAtTime(0.0001, now + index * 0.18);
    gain.gain.exponentialRampToValueAtTime(0.3, now + index * 0.18 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.18 + 0.6);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now + index * 0.18);
    oscillator.stop(now + index * 0.18 + 0.7);
  });
}

/** TV wall for the event: live arrivals, the bus on the delta and the QR code. */
export function BusScreen() {
  const t = useTranslations("busTrip.screen");
  const locale = useLocale();
  const params = useSearchParams();
  const eventCode =
    params.get(BUS_TRIP_EVENT_PARAM) ?? BUS_TRIP_DEFAULT_EVENT_CODE;
  const trip = useBusTrip(eventCode);
  const slugs = useMemo(
    () =>
      trip.data?.species
        .filter((entry) => entry.enabled)
        .map((entry) => entry.animalSlug) ?? [],
    [trip.data],
  );
  const { animals, isLoading: animalsLoading } = useAnimalsBySlug(slugs);
  const [live, setLive] = useState<BusTripLive | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [spotlight, setSpotlight] = useState<CompletionRecord | null>(null);
  const [lastArrival, setLastArrival] = useState(0);
  const [idle, setIdle] = useState(false);
  const [idleStep, setIdleStep] = useState(0);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);
  const seen = useRef<Set<string> | null>(null);
  const queue = useRef<CompletionRecord[]>([]);
  const audio = useRef<AudioContext | null>(null);
  useWakeLock();

  useEffect(() => {
    let retry: number | undefined;
    let stop = () => {};
    const start = () => {
      stop = subscribeBusTripLive(
        eventCode,
        (next) => {
          setError(null);
          setLive(next);
          // The first snapshot is history: only later arrivals get a moment.
          if (!seen.current) {
            seen.current = new Set(next.records.map((r) => r.ticketId));
            return;
          }
          const fresh = newArrivals(next.records, seen.current);
          for (const record of fresh) seen.current.add(record.ticketId);
          queue.current.push(...fresh);
        },
        (failure) => {
          setError(failure);
          stop();
          retry = window.setTimeout(start, 5000);
        },
      );
    };
    start();
    return () => {
      window.clearTimeout(retry);
      stop();
    };
  }, [eventCode]);

  // Quiet for a while: the side panel alternates the leaderboard with the species.
  useEffect(() => {
    const timer = window.setTimeout(() => setIdle(true), IDLE_MS);
    return () => window.clearTimeout(timer);
  }, [lastArrival]);
  useEffect(() => {
    if (!idle) return;
    const timer = window.setInterval(
      () => setIdleStep((value) => value + 1),
      IDLE_CARD_MS,
    );
    return () => window.clearInterval(timer);
  }, [idle]);

  // The latest arrival stays marked until the next one, or for a minute.
  useEffect(() => {
    if (!highlight) return;
    const timer = window.setTimeout(() => setHighlight(null), HIGHLIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [highlight]);

  // One arrival at a time takes the stage, then shrinks onto the wall.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSpotlight((current) => {
        if (current) return null;
        const next = queue.current.shift() ?? null;
        if (next) {
          setIdle(false);
          setIdleStep(0);
          setHighlight(next.ticketId);
          setLastArrival(Date.now());
          if (audio.current) chime(audio.current);
        }
        return next;
      });
    }, SPOTLIGHT_MS / 2);
    return () => window.clearInterval(timer);
  }, []);

  const pairs = useMemo(
    () =>
      animals.flatMap((animal) =>
        (
          trip.data?.species.find((entry) => entry.animalSlug === animal.slug)
            ?.chat ?? []
        ).map((entry) => ({ animal, entry })),
      ),
    [animals, trip.data],
  );
  const board = useMemo(() => rankLeaderboard(live?.scores ?? []), [live]);

  const map = useMemo(
    () => projectProvinces(provinceGeo, MEKONG_DELTA_PROVINCE_NAMES, MAP_WIDTH),
    [],
  );
  const qr = useMemo(
    () =>
      renderSVG(
        `${siteUrl()}/${locale}/chuyen-xe?${BUS_TRIP_EVENT_PARAM}=${eventCode}`,
        { border: 1 },
      ),
    [locale, eventCode],
  );

  // Wait for the animals too, so stickers never flash a raw slug.
  if (trip.isPending || animalsLoading || (!live && !error))
    return (
      <JournalPage textured={false} className="grid place-items-center">
        <CatalogFeedback loading variant="journal" />
      </JournalPage>
    );
  if (trip.error || !trip.data)
    return (
      <JournalPage textured={false} className="grid place-items-center">
        <CatalogFeedback
          error={trip.error}
          onRetry={() => void trip.refetch()}
          variant="journal"
        />
      </JournalPage>
    );

  const count = live?.count ?? 0;
  const animalOf = (slug: string) => animals.find((a) => a.slug === slug);
  const rankOf = (ticketId: string) =>
    board.find((entry) => entry.record.ticketId === ticketId);
  const pair =
    !spotlight && idle && idleStep % 2 === 1 && pairs.length
      ? pairs[((idleStep - 1) / 2) % pairs.length]
      : undefined;
  const routePoints = ROUTE.map(
    (name): [number, number] =>
      map.provinces.find((province) => province.name === name)?.center ?? [
        0, 0,
      ],
  );
  const [busX, busY] = pointAlong(routePoints, (count % LAP) / LAP);
  const wall = wallOrder(board, live?.records ?? []).filter(
    ({ record }) => record.ticketId !== spotlight?.ticketId,
  );
  const eventName = localize(trip.data.event, "name", locale);
  const ticker = `${t("ticker")} · ${eventName} · `;
  const busW = 96;
  const busH = (busW * BUS_TRIP_BUS_SIDE.height) / BUS_TRIP_BUS_SIDE.width;

  return (
    <JournalPage className="h-svh overflow-hidden">
      <main className="relative grid h-svh grid-cols-[minmax(0,1fr)_26rem] grid-rows-[auto_minmax(0,1fr)_auto] gap-6 p-8">
        <header className="col-span-2 flex items-center gap-6">
          <IconBadge icon={BusIcon} size="lg" tilt shadow="md" />
          <div>
            <Eyebrow>{eventName}</Eyebrow>
            <JournalHeading level={1} size="hero">
              {t("title")}
            </JournalHeading>
          </div>
          <PaperCard
            radius="2xl"
            shadow="md"
            className="ml-auto -rotate-1 px-6 py-3"
          >
            <p className="font-display text-5xl font-bold text-primary tabular-nums">
              {t("count", { count })}
            </p>
          </PaperCard>
          {(live?.offline || error !== null) && (
            <Chip className="border-stamp px-4 py-2 text-lg font-semibold text-stamp">
              <WifiOffIcon aria-hidden className="size-5" />
              {t("offline")}
            </Chip>
          )}
          <StickerIconButton
            onClick={() => {
              if (muted) {
                audio.current ??= new AudioContext();
                void audio.current.resume();
              }
              setMuted(!muted);
              if (!muted) void audio.current?.suspend();
            }}
            aria-label={muted ? t("unmute") : t("mute")}
          >
            {muted ? (
              <VolumeXIcon aria-hidden className="size-5" />
            ) : (
              <Volume2Icon aria-hidden className="size-5" />
            )}
          </StickerIconButton>
          <StickerIconButton
            onClick={() => void document.documentElement.requestFullscreen?.()}
            aria-label={t("fullscreen")}
          >
            <ExpandIcon aria-hidden className="size-5" />
          </StickerIconButton>
        </header>

        <section className="grid min-h-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-8">
          <PaperCard className="flex min-h-0 items-center justify-center p-6">
            <TapeCorners />
            <svg
              viewBox={`0 0 ${map.width} ${map.height}`}
              className="max-h-full w-full overflow-visible"
              role="img"
              aria-label={t("count", { count })}
            >
              {map.provinces.map((province) => (
                <path
                  key={province.name}
                  d={province.d}
                  className="fill-primary/25 stroke-ink"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              ))}
              <polyline
                points={routePoints.map((point) => point.join(",")).join(" ")}
                fill="none"
                className="stroke-stamp"
                strokeWidth={4}
                strokeDasharray="12 10"
                strokeLinecap="round"
              />
              {ROUTE.map((name, index) => (
                <g key={name}>
                  <circle
                    cx={routePoints[index][0]}
                    cy={routePoints[index][1]}
                    r={7}
                    className="fill-paper-card stroke-ink"
                    strokeWidth={3}
                  />
                  <text
                    x={routePoints[index][0]}
                    y={routePoints[index][1] + 38}
                    textAnchor="middle"
                    className="fill-ink stroke-paper-card font-cute text-[26px] font-bold [paint-order:stroke]"
                    strokeWidth={6}
                    strokeLinejoin="round"
                  >
                    {provinceLabel(ROUTE_SLUG[name], locale)}
                  </text>
                </g>
              ))}
              <motion.g
                animate={{ x: busX, y: busY }}
                transition={{ type: "spring", stiffness: 40, damping: 12 }}
              >
                <image
                  href={BUS_TRIP_BUS_SIDE.src}
                  x={-busW / 2}
                  y={-busH + 8}
                  width={busW}
                  height={busH}
                />
              </motion.g>
            </svg>
          </PaperCard>
          <ul className="grid min-h-0 auto-rows-min grid-cols-4 content-start gap-x-5 gap-y-6 overflow-hidden px-4 pt-6 xl:grid-cols-5">
            {wall.length === 0 && (
              <li className="col-span-full">
                <Handwritten size="lg" tone="muted">
                  {t("empty")}
                </Handwritten>
              </li>
            )}
            {wall.map(({ record, rank }, index) => (
              <motion.li
                key={record.ticketId}
                layoutId={`ticket-${record.ticketId}`}
                // Top-aligned so the highlight hugs the frame, not the row height.
                className={cn(
                  "relative self-start",
                  tiltAt(index, TILTS.scattered),
                  record.ticketId === highlight && "z-10 scale-105",
                )}
              >
                <Sticker
                  record={record}
                  animal={animalOf(record.animalSlug)}
                  rank={rank}
                  highlighted={record.ticketId === highlight}
                />
              </motion.li>
            ))}
          </ul>
        </section>

        <aside className="flex min-h-0 flex-col gap-6">
          <PaperCard className="flex flex-col items-center gap-3 p-6">
            <TapeCorners />
            <div
              className="w-full max-w-72 [&>svg]:h-auto [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
            <JournalHeading level={2} size="section">
              {t("scan")}
            </JournalHeading>
          </PaperCard>
          {pair ? (
            <IdleSpecies {...pair} locale={locale} />
          ) : (
            <Leaderboard
              board={board}
              highlight={highlight}
              animalOf={animalOf}
            />
          )}
        </aside>

        {/* A strip of washi tape carrying the ticker. */}
        <footer className="col-span-2 -mx-2 -rotate-[0.4deg] overflow-hidden bg-tape py-3 whitespace-nowrap text-ink shadow-sm">
          <motion.p
            className="inline-block font-cute text-3xl font-bold"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 40, ease: "linear", repeat: Infinity }}
          >
            {ticker.repeat(4)}
          </motion.p>
        </footer>

        <AnimatePresence>
          {spotlight && (
            <motion.div
              key={spotlight.ticketId}
              className={cn(
                "pointer-events-none absolute inset-0 grid place-items-center",
                JOURNAL_OVERLAY,
              )}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                layoutId={`ticket-${spotlight.ticketId}`}
                className="w-[26rem]"
                initial={{ scale: 0.3, rotate: -10 }}
                animate={{ scale: 1, rotate: -2 }}
                transition={{ type: "spring", stiffness: 200, damping: 16 }}
              >
                <Sticker
                  record={spotlight}
                  animal={animalOf(spotlight.animalSlug)}
                  rank={rankOf(spotlight.ticketId)?.rank}
                  large
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </JournalPage>
  );
}

/** A passenger's polaroid on the wall; the large one is stamped on arrival. */
function Sticker({
  record,
  animal,
  rank,
  large = false,
  highlighted = false,
}: {
  record: CompletionRecord;
  animal?: Animal;
  /** Leaderboard rank; field trips and low scores have none. */
  rank?: number;
  large?: boolean;
  /** The latest arrival on the wall: outlined and labelled on the frame. */
  highlighted?: boolean;
}) {
  const t = useTranslations("busTrip.screen");
  const locale = useLocale();
  const name = animal ? localize(animal, "name", locale) : "";
  return (
    <Polaroid
      size={large ? "md" : "sm"}
      aspect="aspect-square"
      pins={
        large ? (
          <TapeCorners />
        ) : highlighted ? (
          <>
            {/* Drawn inside the frame so it hugs the paper, not the list item. */}
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-1.5 z-10 border-4 border-stamp"
            />
            <Chip className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 border-stamp bg-paper-card px-2 py-0.5 text-xs font-bold whitespace-nowrap text-stamp">
              {t("latest")}
            </Chip>
          </>
        ) : undefined
      }
      caption={
        <span className="flex w-full flex-col items-center">
          <span
            className={cn(
              "font-display font-bold text-ink",
              large ? "text-4xl" : "text-lg",
            )}
          >
            {!large && rank
              ? t("rankTicket", { rank, number: record.ticketNo })
              : t("ticketNo", { number: record.ticketNo })}
          </span>
          <span
            className={cn(
              "truncate text-ink/70",
              large ? "text-2xl" : "text-xs",
            )}
          >
            {large ? `${name} · ${t(`via.${record.via}`)}` : name}
          </span>
          {large && record.score !== undefined && (
            <span className="font-display text-3xl font-bold text-stamp tabular-nums">
              {rank
                ? t("rankScore", { rank, score: record.score })
                : t("points", { score: record.score })}
            </span>
          )}
          {record.pledge && (
            <figure
              aria-label={t("pledged")}
              className={cn(
                "mt-1 flex w-full flex-col border-t-2 pt-1 text-left whitespace-normal text-ink",
                DASHED_RULE,
                large ? "gap-1 text-xl" : "text-[0.65rem] leading-tight",
              )}
            >
              <blockquote
                className={cn(
                  "font-cute break-words",
                  !large && "line-clamp-4",
                )}
              >
                {t("pledgeQuote", { text: record.pledge.text })}
              </blockquote>
              <figcaption className="self-end truncate font-cute text-ink/80">
                {t("signedBy", { name: record.pledge.name })}
              </figcaption>
            </figure>
          )}
        </span>
      }
    >
      {animal && (
        <Image
          src={animal.heroImage}
          alt=""
          fill
          sizes={large ? "416px" : "160px"}
          className="object-cover"
        />
      )}
      {large && (
        <motion.span {...stampSlam(-12)} className="absolute right-3 bottom-3">
          <RubberStamp size="lg" className="bg-paper-card/80">
            <CheckIcon aria-hidden className="size-5" />
            <span className="px-1 text-[0.6rem] leading-tight font-bold uppercase">
              {t("arrived")}
            </span>
          </RubberStamp>
        </motion.span>
      )}
    </Polaroid>
  );
}

/** Top road scores; the latest arrival is marked, even below the top rows. */
function Leaderboard({
  board,
  highlight,
  animalOf,
}: {
  board: LeaderboardEntry[];
  highlight: string | null;
  animalOf: (slug: string) => Animal | undefined;
}) {
  const t = useTranslations("busTrip.screen");
  const top = board.slice(0, LEADERBOARD_ROWS);
  const latest = board.find((entry) => entry.record.ticketId === highlight);
  const rows = latest && !top.includes(latest) ? [...top, latest] : top;
  return (
    <PaperCard className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-5">
      <JournalHeading
        level={2}
        size="section"
        className="flex items-center gap-2"
      >
        <TrophyIcon aria-hidden className="size-7 text-stamp" />
        {t("leaderboard")}
      </JournalHeading>
      {rows.length === 0 ? (
        <Handwritten size="lg" tone="muted">
          {t("leaderboardEmpty")}
        </Handwritten>
      ) : (
        <ol className="flex min-h-0 flex-col gap-2">
          {rows.map((entry, index) => (
            <Fragment key={entry.record.ticketId}>
              {/* The latest arrival below the top rows, after a dashed rule. */}
              {index === LEADERBOARD_ROWS && (
                <li aria-hidden className={cn("border-t-2", DASHED_RULE)} />
              )}
              <LeaderboardRow
                entry={entry}
                animal={animalOf(entry.record.animalSlug)}
                highlighted={entry === latest}
              />
            </Fragment>
          ))}
        </ol>
      )}
    </PaperCard>
  );
}

function LeaderboardRow({
  entry: { record, rank },
  animal,
  highlighted,
}: {
  entry: LeaderboardEntry;
  animal?: Animal;
  highlighted: boolean;
}) {
  const t = useTranslations("busTrip.screen");
  const locale = useLocale();
  return (
    <motion.li
      layout
      aria-current={highlighted || undefined}
      animate={highlighted ? { scale: [1, 1.06, 1] } : { scale: 1 }}
      transition={
        highlighted ? { duration: 1.2, repeat: 2 } : { duration: 0.3 }
      }
      className={cn(
        "flex items-center gap-3 rounded-2xl border-2 px-3 py-2",
        highlighted
          ? "border-stamp bg-tape text-ink shadow-md"
          : "border-transparent",
      )}
    >
      <span
        aria-label={t("rank", { rank })}
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink font-display text-xl font-bold tabular-nums",
          rank === 1 ? "bg-tape" : "bg-paper-card",
        )}
      >
        {rank}
      </span>
      <span className="relative size-10 shrink-0 overflow-hidden rounded-full border-2 border-ink">
        {animal && (
          <Image
            src={animal.heroImage}
            alt=""
            fill
            sizes="40px"
            className="object-cover"
          />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="truncate font-display text-lg font-bold text-ink">
          {record.pledge?.name ?? t("ticketNo", { number: record.ticketNo })}
        </span>
        <span className="truncate text-sm text-ink/70">
          {record.pledge
            ? t("ticketNo", { number: record.ticketNo })
            : animal
              ? localize(animal, "name", locale)
              : ""}
        </span>
      </span>
      <span className="shrink-0 font-display text-2xl font-bold text-primary tabular-nums">
        {t("points", { score: record.score ?? 0 })}
      </span>
    </motion.li>
  );
}

/** While nobody is arriving, the side panel takes turns with the animals' Q&A. */
function IdleSpecies({
  animal,
  entry,
  locale,
}: {
  animal: Animal;
  entry: BusTripChatEntry;
  locale: string;
}) {
  return (
    <PaperCard
      variant="dashed"
      className="flex min-h-0 flex-1 flex-col overflow-hidden p-5"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${animal.slug}-${entry.id}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="flex min-h-0 flex-1 flex-col gap-4"
        >
          <p className="self-end rounded-3xl rounded-br-md bg-primary px-5 py-3 text-lg font-semibold text-primary-foreground">
            {localize(entry, "question", locale)}
          </p>
          <div className="flex items-end gap-3">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-full border-2 border-ink">
              <Image
                src={animal.heroImage}
                alt=""
                fill
                sizes="56px"
                className="object-cover"
              />
            </span>
            <p className="line-clamp-5 rounded-3xl rounded-bl-md border-2 border-ink/15 bg-paper-card px-5 py-3 text-lg leading-relaxed text-ink">
              {localize(entry, "answer", locale)}
            </p>
          </div>
          <Handwritten size="lg" className="mt-auto">
            {localize(animal, "name", locale)}
          </Handwritten>
        </motion.div>
      </AnimatePresence>
    </PaperCard>
  );
}
