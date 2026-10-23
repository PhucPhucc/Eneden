"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { renderSVG } from "uqr";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  BUS_TRIP_DEFAULT_EVENT_CODE,
  BUS_TRIP_EVENT_PARAM,
} from "@/data/bus-trip";
import {
  type CompletionRecord,
  newArrivals,
  rankLeaderboard,
  wallOrder,
} from "@/lib/bus-trip-completion";
import { type BusTripLive, subscribeBusTripLive } from "@/lib/bus-trip-live";
import { localize } from "@/lib/locale-text";
import { useAnimalsBySlug, useBusTrip } from "@/lib/queries";
import { siteUrl } from "@/lib/social-share";
import { cn } from "@/lib/utils";

import { BusLoadingScreen } from "./BusLoader";
import { ScreenHeader } from "./ScreenHeader";
import { ScreenJourneyMap } from "./ScreenJourneyMap";
import { ScreenIdleSpecies, ScreenLeaderboard } from "./ScreenLeaderboard";
import { ScreenQrPanel } from "./ScreenQrPanel";
import { ScreenSteps } from "./ScreenSteps";
import { ScreenTickets, TicketCard } from "./ScreenTickets";
import { TRIP_FONTS } from "./trip-fonts";

const SPOTLIGHT_MS = 4000;
const IDLE_MS = 45_000;
const IDLE_CARD_MS = 12_000;
/** How long the latest arrival stays highlighted on the wall and leaderboard. */
const HIGHLIGHT_MS = 60_000;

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

/** Cream ground and the trip's fonts; honours reduced motion. */
function ScreenShell({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          TRIP_FONTS,
          "min-h-svh bg-trip-cream font-trip text-trip-earth selection:bg-trip-sun selection:text-trip-earth",
          className,
        )}
      >
        {children}
      </div>
    </MotionConfig>
  );
}

/** TV wall for the event: live arrivals, the bus on the delta and the QR code. */
export function BusScreen() {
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
  const catalog = useAnimalsBySlug(slugs);
  const animalsLoading = catalog.isLoading;
  // The TV shows each animal small, so the event's avatar replaces the photo.
  const animals = useMemo(
    () =>
      catalog.animals.map((animal) => {
        const avatar = trip.data?.species.find(
          (entry) => entry.animalSlug === animal.slug,
        )?.sprites.avatar;
        return avatar ? { ...animal, heroImage: avatar } : animal;
      }),
    [catalog.animals, trip.data],
  );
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
    return <BusLoadingScreen large />;
  if (trip.error || !trip.data)
    return (
      <ScreenShell className="grid place-items-center">
        <CatalogFeedback
          error={trip.error}
          onRetry={() => void trip.refetch()}
          variant="journal"
        />
      </ScreenShell>
    );

  const count = live?.count ?? 0;
  const animalOf = (slug: string) => animals.find((a) => a.slug === slug);
  const rankOf = (ticketId: string) =>
    board.find((entry) => entry.record.ticketId === ticketId);
  const pair =
    !spotlight && idle && idleStep % 2 === 1 && pairs.length
      ? pairs[((idleStep - 1) / 2) % pairs.length]
      : undefined;
  const wall = wallOrder(board, live?.records ?? []).filter(
    ({ record }) => record.ticketId !== spotlight?.ticketId,
  );

  return (
    <ScreenShell className="lg:h-svh lg:overflow-hidden">
      <main className="relative grid min-h-svh grid-cols-1 gap-5 p-4 sm:p-6 md:grid-cols-2 lg:h-svh lg:grid-cols-[33fr_43fr_24fr] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:px-7 lg:py-5">
        <div className="md:col-span-2 lg:col-span-3">
          <ScreenHeader
            eventName={localize(trip.data.event, "name", locale)}
            count={count}
            offline={Boolean(live?.offline) || error !== null}
            muted={muted}
            onToggleSound={() => {
              if (muted) {
                audio.current ??= new AudioContext();
                void audio.current.resume();
              }
              setMuted(!muted);
              if (!muted) void audio.current?.suspend();
            }}
          />
        </div>

        <ScreenJourneyMap count={count} className="min-h-[28rem] lg:min-h-0" />

        <ScreenTickets
          wall={wall}
          highlight={highlight}
          animalOf={animalOf}
          className="min-h-[32rem] lg:min-h-0"
        />

        <aside className="flex min-h-0 flex-col gap-5 md:col-span-2 md:grid md:grid-cols-2 lg:col-span-1 lg:flex">
          <ScreenQrPanel qr={qr} />
          {pair ? (
            <ScreenIdleSpecies {...pair} locale={locale} />
          ) : (
            <ScreenLeaderboard
              board={board}
              highlight={highlight}
              animalOf={animalOf}
            />
          )}
        </aside>

        <ScreenSteps className="md:col-span-2 lg:col-span-3" />

        <AnimatePresence>
          {spotlight && (
            <motion.div
              key={spotlight.ticketId}
              className="pointer-events-none fixed inset-0 z-20 grid place-items-center bg-trip-forest/60 backdrop-blur-sm"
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
                <TicketCard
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
    </ScreenShell>
  );
}
