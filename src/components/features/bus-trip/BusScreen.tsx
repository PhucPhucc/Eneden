"use client";

import {
  BusIcon,
  CheckIcon,
  ExpandIcon,
  Volume2Icon,
  VolumeXIcon,
  WifiOffIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { type CompletionRecord, newArrivals } from "@/lib/bus-trip-completion";
import { type BusTripLive, subscribeBusTripLive } from "@/lib/bus-trip-live";
import { pointAlong, projectProvinces } from "@/lib/bus-trip-map";
import { localize } from "@/lib/locale-text";
import { useAnimalsBySlug, useBusTrip } from "@/lib/queries";
import { siteUrl } from "@/lib/social-share";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";
import type { BusTripSpecies } from "@/types/bus-trip";

import { provinceLabel } from "./bus-trip-labels";

const SPOTLIGHT_MS = 4000;
const IDLE_MS = 45_000;
const IDLE_CARD_MS = 12_000;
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

  // Quiet for a while: the side panel starts introducing the species.
  useEffect(() => {
    const timer = window.setTimeout(() => setIdle(true), IDLE_MS);
    return () => window.clearTimeout(timer);
  }, [lastArrival]);

  // One arrival at a time takes the stage, then shrinks onto the wall.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSpotlight((current) => {
        if (current) return null;
        const next = queue.current.shift() ?? null;
        if (next) {
          setIdle(false);
          setLastArrival(Date.now());
          if (audio.current) chime(audio.current);
        }
        return next;
      });
    }, SPOTLIGHT_MS / 2);
    return () => window.clearInterval(timer);
  }, []);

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
  const routePoints = ROUTE.map(
    (name): [number, number] =>
      map.provinces.find((province) => province.name === name)?.center ?? [
        0, 0,
      ],
  );
  const [busX, busY] = pointAlong(routePoints, (count % LAP) / LAP);
  const wall = (live?.records ?? []).filter(
    (record) => record.ticketId !== spotlight?.ticketId,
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
          <ul className="grid min-h-0 auto-rows-min grid-cols-4 content-start gap-x-5 gap-y-6 overflow-hidden px-2 pt-2 xl:grid-cols-5">
            {wall.length === 0 && (
              <li className="col-span-full">
                <Handwritten size="lg" tone="muted">
                  {t("empty")}
                </Handwritten>
              </li>
            )}
            {wall.map((record, index) => (
              <motion.li
                key={record.ticketId}
                layoutId={`ticket-${record.ticketId}`}
                className={tiltAt(index, TILTS.scattered)}
              >
                <Sticker record={record} animal={animalOf(record.animalSlug)} />
              </motion.li>
            ))}
          </ul>
        </section>

        <aside className="flex min-h-0 flex-col gap-6">
          <PaperCard className="flex flex-col items-center gap-3 p-6">
            <TapeCorners />
            <div
              className="w-full [&>svg]:h-auto [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
            <JournalHeading level={2} size="section">
              {t("scan")}
            </JournalHeading>
          </PaperCard>
          <IdleSpecies
            active={!spotlight && idle}
            animals={animals}
            species={trip.data.species}
            locale={locale}
          />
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
  large = false,
}: {
  record: CompletionRecord;
  animal?: Animal;
  large?: boolean;
}) {
  const t = useTranslations("busTrip.screen");
  const locale = useLocale();
  const name = animal ? localize(animal, "name", locale) : "";
  return (
    <Polaroid
      size={large ? "md" : "sm"}
      aspect="aspect-square"
      pins={large ? <TapeCorners /> : undefined}
      caption={
        <span className="flex w-full flex-col items-center">
          <span
            className={cn(
              "font-display font-bold text-ink",
              large ? "text-4xl" : "text-lg",
            )}
          >
            {t("ticketNo", { number: record.ticketNo })}
          </span>
          <span
            className={cn(
              "truncate text-ink/70",
              large ? "text-2xl" : "text-xs",
            )}
          >
            {large ? `${name} · ${t(`via.${record.via}`)}` : name}
          </span>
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

/** While nobody is arriving, the side panel cycles through the animals' Q&A. */
function IdleSpecies({
  active,
  animals,
  species,
  locale,
}: {
  active: boolean;
  animals: Animal[];
  species: BusTripSpecies[];
  locale: string;
}) {
  const [index, setIndex] = useState(0);
  const pairs = animals.flatMap((animal) =>
    (species.find((entry) => entry.animalSlug === animal.slug)?.chat ?? []).map(
      (entry) => ({ animal, entry }),
    ),
  );
  useEffect(() => {
    if (!active || pairs.length < 2) return;
    const timer = window.setInterval(
      () => setIndex((value) => value + 1),
      IDLE_CARD_MS,
    );
    return () => window.clearInterval(timer);
  }, [active, pairs.length]);
  const pair = pairs.length ? pairs[index % pairs.length] : undefined;
  if (!pair) return null;
  const { animal, entry } = pair;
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
