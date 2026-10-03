"use client";

import {
  BinocularsIcon,
  BirdIcon,
  LightbulbIcon,
  ScrollTextIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { parseMigrationJourneyConfig } from "@/lib/animal-games";
import type { KnowledgeResult } from "@/lib/game-knowledge-check";
import {
  availableMoves,
  createJourney,
  findStop,
  flyTo,
  type JourneyEvent,
  journeyReport,
  MAX_ENERGY,
  STOP_BEHAVIORS,
  type StopBehavior,
  surveyStop,
} from "@/lib/migration-journey";
import { randomSeed } from "@/lib/seeded-random";
import { cn } from "@/lib/utils";
import type { GameFact, GameModuleProps } from "@/types/game";

import { FactDialog } from "../strategy/FactDialog";
import { FieldReport } from "../strategy/FieldReport";
import { GameShell } from "../strategy/GameShell";
import { KnowledgeCheck } from "../strategy/KnowledgeCheck";
import { StatMeter } from "../strategy/StatMeter";
import { type MapNode, StrategyMap } from "../strategy/StrategyMap";

type Phase = "intro" | "play" | "quiz" | "report";

export function MigrationJourneyGame({
  animal,
  game,
  locale,
  onComplete,
}: GameModuleProps) {
  const t = useTranslations("game.migration");
  const ts = useTranslations("game.strategy");
  const vi = locale === "vi";
  const subject = vi ? animal.nameVi : animal.nameEn;
  // A round keeps one config snapshot even if the catalog refetches.
  const [config] = useState(() => parseMigrationJourneyConfig(game.config));
  const [journey, setJourney] = useState(() =>
    createJourney(config, randomSeed()),
  );
  const [phase, setPhase] = useState<Phase>("intro");
  const [selectedId, setSelectedId] = useState<string>();
  const [behavior, setBehavior] = useState<StopBehavior>("vigilant");
  const [popup, setPopup] = useState<{
    fact: GameFact;
    headline: string;
  } | null>(null);
  const [knowledge, setKnowledge] = useState<KnowledgeResult>();
  const completion = useRef(onComplete);
  useEffect(() => {
    completion.current = onComplete;
  }, [onComplete]);

  const name = (stop: { nameVi: string; nameEn: string }) =>
    vi ? stop.nameVi : stop.nameEn;
  const fact = (id: string) => config.facts.find((f) => f.id === id)!;
  const moves = availableMoves(config, journey);
  const current = findStop(config, journey.stopId);
  const goal = findStop(config, config.goalId);
  const selected = selectedId ? findStop(config, selectedId) : undefined;
  const selectedMove = moves.find((move) => move.stop.id === selectedId);

  function describe(event: JourneyEvent) {
    const stop = name(findStop(config, event.stopId));
    if (event.kind === "threat") {
      const threat = config.threats.find((x) => x.id === event.threatId)!;
      return t("event.threat", {
        threat: name(threat),
        lost: event.lost,
        stop,
      });
    }
    return t(`event.${event.kind}`, { stop, lost: event.lost });
  }

  function fly() {
    if (!selectedMove) return;
    const next = flyTo(config, journey, selectedMove.stop.id, behavior);
    const events = next.log.slice(journey.log.length);
    // Lead with the most consequential event so the lesson follows the loss.
    const lead =
      events.find((e) => e.kind === "threat") ??
      events.find((e) => e.kind === "exhausted") ??
      events[0];
    setJourney(next);
    setSelectedId(undefined);
    if (lead) setPopup({ fact: fact(lead.factId), headline: describe(lead) });
  }

  function closePopup() {
    setPopup(null);
    if (journey.status === "arrived") setPhase("quiz");
    if (journey.status === "failed") setPhase("report");
  }

  function finishQuiz(result: KnowledgeResult) {
    setKnowledge(result);
    setPhase("report");
    completion.current();
  }

  function replay() {
    setJourney(createJourney(config, randomSeed()));
    setSelectedId(undefined);
    setKnowledge(undefined);
    setPhase("play");
  }

  const nodes: MapNode[] = config.stops.map((stop) => {
    const reachable = moves.find((move) => move.stop.id === stop.id);
    const tone =
      stop.id === journey.stopId
        ? "current"
        : stop.id === config.goalId
          ? "goal"
          : reachable
            ? "reachable"
            : journey.visited.includes(stop.id)
              ? "visited"
              : "idle";
    const details = [
      name(stop),
      stop.id === journey.stopId ? t("current", { name: name(stop) }) : "",
      reachable ? t("flightDays", { days: reachable.days }) : "",
      stop.id === config.goalId ? t("goalBadge") : "",
    ].filter(Boolean);
    return {
      id: stop.id,
      x: stop.x,
      y: stop.y,
      label: name(stop),
      ariaLabel: details.join(", "),
      tone,
    };
  });
  const position = (id: string) => {
    const stop = findStop(config, id);
    return { x: stop.x, y: stop.y };
  };
  const travelled = new Set(
    journey.visited.slice(1).map((id, i) => `${journey.visited[i]}>${id}`),
  );
  const links = config.routes.map((route) => ({
    id: `${route.from}-${route.to}`,
    from: position(route.from),
    to: position(route.to),
    active:
      travelled.has(`${route.from}>${route.to}`) ||
      travelled.has(`${route.to}>${route.from}`),
  }));

  const report = journeyReport(config, journey);
  const success = journey.status === "arrived";
  const surveyed = selected && journey.surveyed.includes(selected.id);

  const overlay =
    phase === "intro" ? (
      <div className="grid gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-amber-300 text-emerald-950">
            <BirdIcon aria-hidden className="size-6" />
          </span>
          <h3 className="font-display text-2xl font-bold">{t("introTitle")}</h3>
        </div>
        <p className="leading-relaxed">
          {t("intro", {
            flock: config.flockSize,
            name: subject,
            start: name(findStop(config, config.startId)),
            goal: name(goal),
            days: config.days,
            min: config.minSurvivors,
          })}
        </p>
        <h4 className="font-bold">{ts("howToPlay")}</h4>
        <ul className="grid list-disc gap-1 pl-5 text-sm">
          <li>{t("ruleRoute")}</li>
          <li>{t("ruleSurvey")}</li>
          <li>{t("ruleBehavior")}</li>
        </ul>
        <Button className="min-h-12" onClick={() => setPhase("play")}>
          {ts("start")}
        </Button>
      </div>
    ) : phase === "quiz" ? (
      <div className="grid gap-4">
        <div>
          <h3 className="font-display text-2xl font-bold">
            {ts("knowledgeTitle")}
          </h3>
          <p className="text-sm">
            {ts("knowledgeIntro", { total: config.questions.length })}
          </p>
        </div>
        <KnowledgeCheck
          questions={config.questions}
          locale={locale}
          onFinish={finishQuiz}
        />
      </div>
    ) : phase === "report" ? (
      <FieldReport
        success={success}
        title={success ? t("successTitle") : ts("failBadge")}
        reason={
          success
            ? undefined
            : journey.failure === "time"
              ? t("failTime")
              : t("failFlock")
        }
        stats={[
          { label: t("survivors"), value: report.survivors },
          { label: t("lost"), value: report.lost },
          { label: t("daysUsed"), value: report.daysUsed },
          { label: t("threatsMet"), value: report.threats.length },
        ]}
        knowledge={knowledge}
        facts={report.factIds.map(fact)}
        takeaways={config.takeaways}
        locale={locale}
        animalSlug={animal.slug}
        onReplay={replay}
      />
    ) : undefined;

  return (
    <>
      <GameShell
        eyebrow={t("eyebrow")}
        title={vi ? game.titleVi : game.titleEn}
        hud={
          <>
            <StatMeter
              label={t("flock")}
              value={`${journey.flock}/${config.flockSize}`}
              ratio={journey.flock / config.flockSize}
              warn={journey.flock <= config.minSurvivors}
            />
            <StatMeter
              label={t("energy")}
              value={journey.energy}
              ratio={journey.energy / MAX_ENERGY}
              warn={journey.energy < 25}
            />
            <StatMeter
              label={t("days")}
              value={journey.daysLeft}
              ratio={journey.daysLeft / config.days}
              warn={journey.daysLeft <= 3}
            />
          </>
        }
        map={
          <StrategyMap
            label={t("mapLabel")}
            variant="wetland"
            nodes={nodes}
            links={links}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        }
        panel={
          <div className="grid gap-4">
            <p className="text-sm font-semibold">
              {t("current", { name: name(current) })}
            </p>
            {!selected ? (
              <p className="text-sm">{t("choose")}</p>
            ) : (
              <div className="grid gap-3 rounded-2xl bg-white/60 p-4 dark:bg-white/5">
                <h3 className="font-display text-xl font-bold">
                  {name(selected)}
                </h3>
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <dt className="opacity-70">{t("food")}</dt>
                    <dd className="font-bold">
                      {t("rating", { value: selected.food })}
                    </dd>
                  </div>
                  <div>
                    <dt className="opacity-70">{t("water")}</dt>
                    <dd className="font-bold">
                      {t("rating", { value: selected.water })}
                    </dd>
                  </div>
                </dl>
                <Button
                  variant="link"
                  className="h-auto justify-start p-0"
                  onClick={() =>
                    setPopup({
                      fact: fact(selected.factId),
                      headline: name(selected),
                    })
                  }
                >
                  <LightbulbIcon aria-hidden />
                  {ts("learnMore")}
                </Button>
                <div className="text-sm">
                  <p className="font-semibold">{t("threats")}</p>
                  {!surveyed ? (
                    <p className="opacity-80">{t("threatsUnknown")}</p>
                  ) : selected.threatIds.length ? (
                    <ul className="mt-1 flex flex-wrap gap-1.5">
                      {selected.threatIds.map((id) => {
                        const threat = config.threats.find((x) => x.id === id)!;
                        return (
                          <li key={id}>
                            <button
                              type="button"
                              onClick={() =>
                                setPopup({
                                  fact: fact(threat.factId),
                                  headline: name(threat),
                                })
                              }
                              className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800 hover:bg-red-200 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none dark:bg-red-950/50 dark:text-red-200"
                            >
                              {name(threat)}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="opacity-80">{t("threatsNone")}</p>
                  )}
                </div>
                {!selectedMove ? (
                  selected.id !== journey.stopId && (
                    <p className="text-sm opacity-80">{t("notReachable")}</p>
                  )
                ) : (
                  <>
                    <p className="text-sm font-semibold">
                      {t("flightDays", { days: selectedMove.days })}
                    </p>
                    <Button
                      variant="outline"
                      className="min-h-11"
                      disabled={surveyed}
                      onClick={() => {
                        const next = surveyStop(config, journey, selected.id);
                        setJourney(next);
                        if (next.status === "failed") setPhase("report");
                      }}
                    >
                      <BinocularsIcon aria-hidden />
                      {surveyed ? t("surveyed") : t("survey")}
                    </Button>
                    {selected.id !== config.goalId && (
                      <fieldset className="grid gap-2">
                        <legend className="mb-1 text-sm font-semibold">
                          {t("behaviorTitle")}
                        </legend>
                        {STOP_BEHAVIORS.map((option) => (
                          <label
                            key={option}
                            className={cn(
                              "flex cursor-pointer items-start gap-2 rounded-xl border border-emerald-900/15 px-3 py-2 text-sm has-focus-visible:ring-2 has-focus-visible:ring-amber-400 dark:border-white/15",
                              behavior === option &&
                                "border-emerald-700 bg-emerald-100/70 dark:border-amber-300 dark:bg-white/10",
                            )}
                          >
                            <input
                              type="radio"
                              name="behavior"
                              value={option}
                              checked={behavior === option}
                              onChange={() => setBehavior(option)}
                              className="mt-1 accent-emerald-700"
                            />
                            <span>
                              <span className="block font-semibold">
                                {t(`behavior.${option}`)}
                              </span>
                              <span className="opacity-75">
                                {t(`behaviorHint.${option}`)}
                              </span>
                            </span>
                          </label>
                        ))}
                      </fieldset>
                    )}
                    <Button className="min-h-12" onClick={fly}>
                      <BirdIcon aria-hidden />
                      {t("fly", { name: name(selected) })}
                    </Button>
                  </>
                )}
              </div>
            )}
            <section>
              <h3 className="flex items-center gap-2 text-sm font-bold">
                <ScrollTextIcon aria-hidden className="size-4" />
                {ts("log")}
              </h3>
              {journey.log.length ? (
                <ol className="mt-2 grid max-h-48 gap-1 overflow-y-auto text-sm">
                  {[...journey.log].reverse().map((event, i) => (
                    <li
                      key={journey.log.length - i}
                      className={cn(
                        event.lost > 0 && "text-red-800 dark:text-red-300",
                      )}
                    >
                      {describe(event)}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-1 text-sm opacity-75">{ts("emptyLog")}</p>
              )}
            </section>
          </div>
        }
        overlay={overlay}
      />
      <FactDialog
        fact={popup?.fact ?? null}
        headline={popup?.headline}
        locale={locale}
        onClose={closePopup}
      />
    </>
  );
}
