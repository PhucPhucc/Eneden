"use client";

import { RotateCcwIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useEffect, useMemo, useState } from "react";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  Eyebrow,
  JournalHeading,
  JournalPage,
  PaperCard,
  stickerButton,
} from "@/components/ui/journal";
import {
  BUS_TRIP_DEFAULT_EVENT_CODE,
  BUS_TRIP_EVENT_PARAM,
} from "@/data/bus-trip";
import type { Locale } from "@/i18n/config";
import {
  type BusTripEventPhase,
  drawSpecies,
  eventPhase,
  isPlayableSpecies,
} from "@/lib/bus-trip";
import {
  huntStep,
  loadBusTripProgress,
  newTicketId,
  saveActiveBusTrip,
  saveBusTripProgress,
} from "@/lib/bus-trip-storage";
import { CatalogError } from "@/lib/catalog";
import { localize } from "@/lib/locale-text";
import { useAnimalsBySlug, useBusTrip } from "@/lib/queries";
import { randomSeed } from "@/lib/seeded-random";
import { cn } from "@/lib/utils";
import type {
  BusTripData,
  BusTripProgress,
  BusTripStage,
} from "@/types/bus-trip";

import { ArrivalStage } from "./ArrivalStage";
import { BusLoadingScreen } from "./BusLoader";
import { BusStopStage } from "./BusStopStage";
import { BusTripGuide } from "./BusTripGuide";
import { type DrawCandidate, DrawStage } from "./DrawStage";
import { NameStage } from "./NameStage";
import { RoadStage } from "./RoadStage";
import { StationCutscene } from "./StationCutscene";
import { TicketStage } from "./TicketStage";
import { TRIP_FONTS } from "./trip-fonts";
import { TripHeader } from "./TripHeader";

const STAGE_NUMBER: Record<BusTripStage, number> = {
  ticket: 1,
  stop: 2,
  road: 3,
  arrival: 4,
};

/** Cream dotted paper of the trip screens, matching the TV wall. */
const TRIP_GROUND =
  "bg-trip-cream bg-[radial-gradient(rgb(73_48_31/0.09)_1px,transparent_1.3px)] bg-size-[16px_16px]";

function Shell({
  children,
  header,
  drawing = false,
}: {
  children: ReactNode;
  /** Replaces the plain eyebrow once a ticket exists. */
  header?: ReactNode;
  /** The draw screen: full height, with the station scenery at the bottom. */
  drawing?: boolean;
}) {
  const t = useTranslations("busTrip");
  return (
    <JournalPage textured={false} className={cn(TRIP_FONTS, TRIP_GROUND)}>
      <main
        className={cn(
          "mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-8 pb-16 sm:pt-12",
          drawing &&
            "min-h-dvh gap-4 overflow-x-clip pt-[max(1.25rem,env(safe-area-inset-top))] pb-0 sm:pt-8",
        )}
      >
        {header ?? <Eyebrow>{t("eyebrow")}</Eyebrow>}
        {children}
      </main>
    </JournalPage>
  );
}

function Closed({ phase }: { phase: Exclude<BusTripEventPhase, "open"> }) {
  const tStates = useTranslations("busTrip.states");
  const locale = useLocale();
  return (
    <PaperCard className="flex flex-col items-start gap-4 p-6">
      <JournalHeading level={1} size="section">
        {phase === "closed" ? tStates("closed") : tStates("upcoming")}
      </JournalHeading>
      {phase === "closed" && <p>{tStates("closedBody")}</p>}
      <Link
        href={`/${locale}/map`}
        className={stickerButton({ tone: "primary" })}
      >
        {tStates("toMap")}
      </Link>
    </PaperCard>
  );
}

/** "Chuyến xe Eneden": event gate, ticket draw and the four stages. */
export function BusTripGame() {
  const params = useSearchParams();
  const eventCode =
    params.get(BUS_TRIP_EVENT_PARAM) ?? BUS_TRIP_DEFAULT_EVENT_CODE;
  const trip = useBusTrip(eventCode);
  // Testers get a reset button: always in dev, or with `?test=1` on a deploy.
  const testing =
    process.env.NODE_ENV === "development" || params.get("test") === "1";

  if (trip.isPending) return <BusLoadingScreen />;
  // A deleted event document means the event is over, not that it broke.
  if (trip.error instanceof CatalogError && trip.error.code === "not-found")
    return (
      <Shell>
        <Closed phase="closed" />
      </Shell>
    );
  if (trip.error || !trip.data)
    return (
      <Shell>
        <CatalogFeedback
          error={trip.error}
          onRetry={() => void trip.refetch()}
          variant="journal"
        />
      </Shell>
    );
  return <Journey data={trip.data} testing={testing} />;
}

function Journey({ data, testing }: { data: BusTripData; testing: boolean }) {
  const t = useTranslations("busTrip");
  const locale = useLocale() as Locale;
  const { event, species } = data;
  // The query only resolves in the browser, so storage is readable here.
  const [phase] = useState(() => eventPhase(event, Date.now()));
  const [stored, setStored] = useState(() =>
    loadBusTripProgress(event.eventCode),
  );
  // Plays once, on the way from the ticket to the stop; a reload skips it.
  const [cutscene, setCutscene] = useState(false);
  // Bumped by the test reset so every stage remounts and replays its intro.
  const [round, setRound] = useState(0);
  const [draft] = useState(() => ({
    ticketId: newTicketId(),
    seed: randomSeed(),
    roll: Math.random(),
  }));
  const enabledSlugs = useMemo(
    () =>
      species.filter((entry) => entry.enabled).map((entry) => entry.animalSlug),
    [species],
  );
  const candidates = useAnimalsBySlug(enabledSlugs);

  // A ticket for a species no longer in the event is dropped and redrawn.
  const kept =
    stored && enabledSlugs.includes(stored.animalSlug) ? stored : null;
  // Every animal the ticket could hold; the draw screen rolls through them.
  const playable = useMemo(
    (): DrawCandidate[] =>
      species.flatMap((entry) => {
        const animal = candidates.animals.find(
          (item) => item.slug === entry.animalSlug,
        );
        return animal && isPlayableSpecies(entry, animal)
          ? [
              {
                slug: animal.slug,
                name: localize(animal, "name", locale),
                image: entry.sprites.standing ?? animal.heroImage,
              },
            ]
          : [];
      }),
    [species, candidates.animals, locale],
  );
  const drawn = useMemo((): BusTripProgress | null => {
    if (kept || candidates.isLoading) return null;
    const animalSlug = drawSpecies(
      playable.map((entry) => entry.slug),
      draft.roll,
    );
    return animalSlug
      ? {
          eventCode: event.eventCode,
          ticketId: draft.ticketId,
          seed: draft.seed,
          animalSlug,
          stage: "ticket",
          revealed: false,
        }
      : null;
  }, [kept, candidates.isLoading, playable, draft, event.eventCode]);
  const progress = kept ?? drawn;

  // Keep the drawn ticket so a reload does not draw another animal.
  useEffect(() => {
    if (!kept && drawn) saveBusTripProgress(drawn);
  }, [kept, drawn]);

  if (phase !== "open")
    return (
      <Shell>
        <Closed phase={phase} />
      </Shell>
    );
  // The animals load after the event, so keep the same loader up meanwhile.
  if (candidates.isLoading) return <BusLoadingScreen />;
  if (!progress) {
    if (candidates.error)
      return (
        <Shell>
          <CatalogFeedback error={candidates.error} variant="journal" />
        </Shell>
      );
    return (
      <Shell>
        <p role="status">{t("states.noSpecies")}</p>
      </Shell>
    );
  }
  const animal = candidates.animals.find(
    (entry) => entry.slug === progress.animalSlug,
  );
  const entry = species.find((item) => item.animalSlug === progress.animalSlug);
  if (!animal || !entry)
    return (
      <Shell>
        <CatalogFeedback
          error={candidates.error ?? new CatalogError("not-found")}
          variant="journal"
        />
      </Shell>
    );

  // Back from the animal's page with it rescued: the bus stop shows under the
  // station cutscene, and the ticket moves on to stage 2 once it ends.
  const rescued = huntStep(progress) === "rescued";
  const view: BusTripProgress = rescued
    ? { ...progress, stage: "stop" }
    : progress;
  const update = (patch: Partial<BusTripProgress>) => {
    const next = { ...progress, ...patch };
    saveBusTripProgress(next);
    // Lets the map and the animal's page pick up the hunt.
    if (huntStep(next) !== "off") saveActiveBusTrip(next.eventCode);
    setStored(next);
    if (patch.stage && patch.stage !== progress.stage)
      window.scrollTo({ top: 0 });
    if (progress.stage === "ticket" && patch.stage === "stop" && !rescued)
      setCutscene(true);
  };
  const endCutscene = () => {
    if (rescued) update({ stage: "stop" });
    setCutscene(false);
  };
  const restart = (next: BusTripProgress) => {
    saveBusTripProgress(next);
    setStored(next);
    setCutscene(false);
    setRound((value) => value + 1);
    window.scrollTo({ top: 0 });
  };
  // Same ticket id on purpose: replaying to stage 4 gets the number the
  // ticket already has, so testing never adds passengers to the TV wall.
  const resetForTest = () =>
    restart({
      eventCode: progress.eventCode,
      ticketId: progress.ticketId,
      animalSlug: progress.animalSlug,
      seed: progress.seed,
      stage: "ticket",
      // Replays the draw; it lands on the same animal.
      revealed: false,
      ...(progress.playerName ? { playerName: progress.playerName } : {}),
    });
  // A new ticket: a fresh draw, and another passenger on the TV wall.
  const playAgain = () =>
    restart({
      eventCode: progress.eventCode,
      ticketId: newTicketId(),
      animalSlug:
        drawSpecies(
          playable.map((item) => item.slug),
          Math.random(),
        ) ?? progress.animalSlug,
      seed: randomSeed(),
      stage: "ticket",
      revealed: false,
      // Same player, new animal: the name is not asked again.
      ...(progress.playerName ? { playerName: progress.playerName } : {}),
    });
  const props = {
    animal,
    species: entry,
    progress: view,
    locale,
    onUpdate: update,
  };
  // Stage 1 starts with the name; tickets saved before that step ask it too.
  const naming = view.stage === "ticket" && !view.playerName;
  const drawing =
    view.stage === "ticket" && (naming || view.revealed === false);
  return (
    <Shell
      key={round}
      drawing={drawing}
      header={
        <TripHeader
          current={STAGE_NUMBER[view.stage]}
          complete={view.stage === "arrival"}
          action={<BusTripGuide stage={view.stage} />}
        />
      }
    >
      {testing && (
        <button
          type="button"
          onClick={resetForTest}
          className="fixed right-3 bottom-3 z-40 flex items-center gap-1.5 rounded-full border-2 border-dashed border-stamp bg-paper-card px-3 py-1.5 text-xs font-bold text-stamp shadow-md hover:bg-tape/40"
        >
          <RotateCcwIcon aria-hidden className="size-3.5" />
          {t("testReset")}
        </button>
      )}
      {view.stage === "ticket" &&
        (naming ? (
          <NameStage onDone={(playerName) => update({ playerName })} />
        ) : drawing ? (
          <DrawStage
            pool={playable}
            drawnSlug={progress.animalSlug}
            onDone={() => update({ revealed: true })}
          />
        ) : (
          <TicketStage {...props} />
        ))}
      {view.stage === "stop" && <BusStopStage {...props} />}
      {(cutscene || rescued) && (
        <StationCutscene
          animal={animal}
          species={entry}
          locale={locale}
          onDone={endCutscene}
        />
      )}
      {view.stage === "road" && <RoadStage {...props} />}
      {view.stage === "arrival" && (
        <ArrivalStage {...props} event={event} onPlayAgain={playAgain} />
      )}
    </Shell>
  );
}
