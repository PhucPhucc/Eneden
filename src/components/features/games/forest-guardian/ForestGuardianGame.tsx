"use client";

import {
  CameraIcon,
  DropletsIcon,
  HandshakeIcon,
  LightbulbIcon,
  type LucideIcon,
  ScrollTextIcon,
  ShieldIcon,
  SproutIcon,
  TreesIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { parseForestGuardianConfig } from "@/lib/animal-games";
import {
  applyAction,
  averageHabitat,
  canApply,
  createForest,
  endTurn,
  type ForestEvent,
  forestReport,
  seasonOf,
  totalOtters,
} from "@/lib/forest-guardian";
import type { KnowledgeResult } from "@/lib/game-knowledge-check";
import { randomSeed } from "@/lib/seeded-random";
import { cn } from "@/lib/utils";
import type { GameFact, GameModuleProps, GuardianActionId } from "@/types/game";

import { FactDialog } from "../strategy/FactDialog";
import { FieldReport } from "../strategy/FieldReport";
import { GameShell } from "../strategy/GameShell";
import { KnowledgeCheck } from "../strategy/KnowledgeCheck";
import { StatMeter } from "../strategy/StatMeter";
import { type MapNode, StrategyMap } from "../strategy/StrategyMap";

type Phase = "intro" | "play" | "quiz" | "report";
const actionIcons: Record<GuardianActionId, LucideIcon> = {
  patrol: ShieldIcon,
  water: DropletsIcon,
  outreach: HandshakeIcon,
  camera: CameraIcon,
  restore: SproutIcon,
};
/** The most serious event of a season leads its summary. */
const severity: ForestEvent["kind"][] = ["fire", "trade", "snare", "birth"];

export function ForestGuardianGame({
  animal,
  game,
  locale,
  onComplete,
}: GameModuleProps) {
  const t = useTranslations("game.guardian");
  const ts = useTranslations("game.strategy");
  const vi = locale === "vi";
  const [config] = useState(() => parseForestGuardianConfig(game.config));
  const [forest, setForest] = useState(() =>
    createForest(config, randomSeed()),
  );
  const [phase, setPhase] = useState<Phase>("intro");
  const [selectedId, setSelectedId] = useState<string>();
  const [popup, setPopup] = useState<{
    fact: GameFact;
    headline: string;
    events?: ForestEvent[];
  } | null>(null);
  const [knowledge, setKnowledge] = useState<KnowledgeResult>();
  const completion = useRef(onComplete);
  useEffect(() => {
    completion.current = onComplete;
  }, [onComplete]);

  const zoneConfig = (id: string) => config.zones.find((z) => z.id === id)!;
  const zoneName = (id: string) => {
    const zone = zoneConfig(id);
    return vi ? zone.nameVi : zone.nameEn;
  };
  const fact = (id: string) => config.facts.find((f) => f.id === id)!;
  const selected = forest.zones.find((zone) => zone.id === selectedId);
  const season = seasonOf(config, Math.min(forest.turn, config.turns - 1));

  function describe(event: ForestEvent) {
    const zone = zoneName(event.zoneId);
    if (event.kind === "action")
      return t("event.action", { action: t(`action.${event.action!}`), zone });
    return t(`event.${event.kind}`, { zone, count: event.count });
  }

  function act(action: GuardianActionId) {
    if (!selected) return;
    const next = applyAction(config, forest, selected.id, action);
    const firstUse = !forest.log.some(
      (event) => event.kind === "action" && event.action === action,
    );
    setForest(next);
    // Explain each conservation tool the first time the player uses it.
    if (firstUse && next !== forest) {
      const factId = config.actions.find((a) => a.id === action)!.factId;
      setPopup({ fact: fact(factId), headline: t(`action.${action}`) });
    }
  }

  function finishSeason() {
    const next = endTurn(config, forest);
    const events = next.log.slice(forest.log.length);
    const lead = severity
      .map((kind) => events.find((event) => event.kind === kind))
      .find(Boolean);
    setForest(next);
    setPopup({
      fact: fact(lead?.factId ?? zoneConfig(next.zones[0].id).factId),
      headline: t("seasonSummary", { turn: forest.turn + 1 }),
      events,
    });
  }

  function closePopup() {
    setPopup(null);
    if (forest.status === "secured") setPhase("quiz");
    if (forest.status === "failed") setPhase("report");
  }

  function finishQuiz(result: KnowledgeResult) {
    setKnowledge(result);
    setPhase("report");
    completion.current();
  }

  function replay() {
    setForest(createForest(config, randomSeed()));
    setSelectedId(undefined);
    setKnowledge(undefined);
    setPhase("play");
  }

  const nodes: MapNode[] = forest.zones.map((zone) => {
    const source = zoneConfig(zone.id);
    const danger = zone.fireRisk >= 60 || zone.snares >= 3;
    const otters = zone.surveyed
      ? t("zoneOtters", { count: zone.otters })
      : t("zoneOttersUnknown");
    return {
      id: zone.id,
      x: source.x,
      y: source.y,
      label: zoneName(zone.id),
      ariaLabel: `${zoneName(zone.id)}, ${otters}`,
      tone: danger ? "alert" : zone.surveyed ? "visited" : "reachable",
      badge: zone.surveyed ? String(zone.otters) : "?",
    };
  });

  const report = forestReport(config, forest);
  const success = forest.status === "secured";
  const otters = totalOtters(forest);
  const habitat = Math.round(averageHabitat(forest));
  const seasonEvents = forest.log.filter(
    (event) => event.turn === forest.turn && event.kind === "action",
  );

  const overlay =
    phase === "intro" ? (
      <div className="grid gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-amber-300 text-emerald-950">
            <TreesIcon aria-hidden className="size-6" />
          </span>
          <h3 className="font-display text-2xl font-bold">{t("introTitle")}</h3>
        </div>
        <p className="leading-relaxed">
          {t("intro", {
            turns: config.turns,
            name: vi ? animal.nameVi : animal.nameEn,
            points: config.actionPoints,
            otters: config.targetOtters,
            habitat: config.targetHabitat,
          })}
        </p>
        <h4 className="font-bold">{ts("howToPlay")}</h4>
        <ul className="grid list-disc gap-1 pl-5 text-sm">
          <li>{t("ruleZones")}</li>
          <li>{t("ruleActions")}</li>
          <li>{t("ruleSeason")}</li>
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
            : otters === 0
              ? t("failExtinct")
              : t("failTargets")
        }
        stats={[
          {
            label: t("otters"),
            value: `${report.otters}/${report.startOtters}`,
          },
          { label: t("habitat"), value: `${report.habitat}%` },
          { label: t("fires"), value: report.fires },
          { label: t("trapped"), value: report.trapped + report.traded },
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
              label={t(`season.${season}`)}
              value={t("turn", {
                current: Math.min(forest.turn + 1, config.turns),
                total: config.turns,
              })}
            />
            <StatMeter
              label={t("points")}
              value={`${forest.pointsLeft}/${config.actionPoints}`}
              ratio={forest.pointsLeft / config.actionPoints}
            />
            <StatMeter
              label={t("otters")}
              value={`${otters}/${config.targetOtters}`}
              ratio={otters / config.targetOtters}
              warn={otters < config.targetOtters}
            />
            <StatMeter
              label={t("habitat")}
              value={`${habitat}%`}
              ratio={habitat / 100}
              warn={habitat < config.targetHabitat}
            />
          </>
        }
        map={
          <StrategyMap
            label={t("mapLabel")}
            variant="forest"
            nodes={nodes}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        }
        panel={
          <div className="grid gap-4">
            {!selected ? (
              <p className="text-sm">{t("selectZone")}</p>
            ) : (
              <div className="grid gap-3 rounded-2xl bg-white/60 p-4 dark:bg-white/5">
                <h3 className="font-display text-xl font-bold">
                  {zoneName(selected.id)}
                </h3>
                <p className="text-sm font-semibold">
                  {selected.surveyed
                    ? t("zoneOtters", { count: selected.otters })
                    : t("zoneOttersUnknown")}
                </p>
                <Button
                  variant="link"
                  className="h-auto justify-start p-0"
                  onClick={() =>
                    setPopup({
                      fact: fact(zoneConfig(selected.id).factId),
                      headline: zoneName(selected.id),
                    })
                  }
                >
                  <LightbulbIcon aria-hidden />
                  {ts("learnMore")}
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <StatMeter
                    label={t("habitat")}
                    value={`${Math.round(selected.habitat)}%`}
                    ratio={selected.habitat / 100}
                    warn={selected.habitat < config.targetHabitat}
                  />
                  <StatMeter
                    label={t("fireRisk")}
                    value={`${Math.round(selected.fireRisk)}%`}
                    ratio={selected.fireRisk / 100}
                    warn={selected.fireRisk >= 60}
                  />
                  <StatMeter
                    label={t("pressure")}
                    value={`${Math.round(selected.pressure)}%`}
                    ratio={selected.pressure / 100}
                    warn={selected.pressure >= 60}
                  />
                  <StatMeter
                    label={t("snares")}
                    value={selected.snares}
                    ratio={selected.snares / 5}
                    warn={selected.snares >= 3}
                  />
                </div>
                <div className="grid gap-2">
                  {config.actions.map((action) => {
                    const Icon = actionIcons[action.id];
                    return (
                      <Button
                        key={action.id}
                        variant="outline"
                        disabled={
                          !canApply(config, forest, selected.id, action.id)
                        }
                        onClick={() => act(action.id)}
                        className="h-auto min-h-12 justify-start py-2 text-left whitespace-normal"
                      >
                        <Icon aria-hidden className="size-5" />
                        <span className="flex-1">
                          <span className="block font-semibold">
                            {t(`action.${action.id}`)}
                          </span>
                          <span className="block text-xs opacity-75">
                            {t(`actionHint.${action.id}`)}
                          </span>
                        </span>
                        <span className="text-xs font-bold">
                          {t("cost", { cost: action.cost })}
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}
            <Button
              className="min-h-12"
              disabled={forest.status !== "playing"}
              onClick={finishSeason}
            >
              {t("endTurn")}
            </Button>
            <section>
              <h3 className="flex items-center gap-2 text-sm font-bold">
                <ScrollTextIcon aria-hidden className="size-4" />
                {ts("log")}
              </h3>
              {seasonEvents.length ? (
                <ol className="mt-2 grid gap-1 text-sm">
                  {seasonEvents.map((event, i) => (
                    <li key={i}>{describe(event)}</li>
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
      >
        {popup?.events && (
          <ul className="grid gap-1 text-sm">
            {popup.events.length ? (
              popup.events.map((event, i) => (
                <li
                  key={i}
                  className={cn(
                    event.kind !== "birth" && "text-red-800 dark:text-red-300",
                  )}
                >
                  {describe(event)}
                </li>
              ))
            ) : (
              <li>{t("quietSeason")}</li>
            )}
          </ul>
        )}
      </FactDialog>
    </>
  );
}
