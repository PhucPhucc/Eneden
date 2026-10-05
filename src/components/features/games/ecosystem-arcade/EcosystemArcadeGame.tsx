"use client";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { parseEcosystemArcadeConfig } from "@/lib/animal-games";
import {
  applyEcosystemInteraction,
  type ArcadeEntity,
  type ArcadePlayer,
  buildEntities,
  createEcosystemScore,
  type EcosystemInteraction,
  ecosystemMissionComplete,
  type EcosystemScore,
  moveEntities,
  movePlayer,
  nearestEntity,
  shouldRelocateAfterInteraction,
  stageForEnergy,
  WORLD_PADDING,
} from "@/lib/ecosystem-arcade";
import { bindArcadeKeyboard } from "@/lib/ecosystem-arcade-input";
import { localize } from "@/lib/locale-text";
import { hashNoise } from "@/lib/seeded-random";
import type { EcosystemSpecies, GameModuleProps } from "@/types/game";

import {
  ArcadeIntro,
  ArcadeResult,
  DirectionButton,
  FactNoticeCard,
  HudValue,
} from "./ArcadeParts";
import {
  type ArcadeImages,
  drawArcadeScene,
  fitCanvas,
} from "./ecosystem-renderer";

type GamePhase = "intro" | "playing" | "result";

interface FactNotice {
  species: EcosystemSpecies;
  outcome: EcosystemInteraction;
}

const RESULT_REDIRECT_DELAY_MS = 2500;

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Unable to load ${src}`));
    image.src = src;
  });
}

export function EcosystemArcadeGame({
  animal,
  game,
  locale,
  onComplete,
}: GameModuleProps) {
  const t = useTranslations("game.ecosystem");
  const router = useRouter();
  const config = useMemo(
    () => parseEcosystemArcadeConfig(game.config),
    [game.config],
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<ArcadePlayer>({
    x: config.worldWidth / 2,
    y: config.worldHeight / 2,
    angle: 0,
  });
  const entitiesRef = useRef(buildEntities(config));
  const scoreRef = useRef(createEcosystemScore());
  const keysRef = useRef(new Set<string>());
  const touchDirectionRef = useRef({ x: 0, y: 0 });
  const actionUntilRef = useRef(0);
  const actionConsumedRef = useRef(false);
  const completedRef = useRef(false);
  const frameRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);
  const lastFrameRef = useRef(0);
  const lastHudUpdateRef = useRef(0);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const imagesRef = useRef<ArcadeImages | null>(null);
  const [phase, setPhase] = useState<GamePhase>("intro");
  const phaseRef = useRef<GamePhase>("intro");
  const [assetsReady, setAssetsReady] = useState(false);
  const [assetError, setAssetError] = useState(false);
  const [score, setScore] = useState<EcosystemScore>(() =>
    createEcosystemScore(),
  );
  const [remaining, setRemaining] = useState(config.durationSeconds);
  const [factNotice, setFactNotice] = useState<FactNotice | null>(null);
  const [won, setWon] = useState(false);

  const stage = stageForEnergy(score.energy, config.stageThresholds);
  const discoveredSpecies = config.species.filter((species) =>
    score.discoveries.includes(species.id),
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      loadImage(config.arenaImageUrl),
      loadImage(config.atlasImageUrl),
    ])
      .then(([arena, atlas]) => {
        if (!active) return;
        imagesRef.current = { arena, atlas };
        setAssetsReady(true);
      })
      .catch(() => {
        if (active) setAssetError(true);
      });
    return () => {
      active = false;
    };
  }, [config.arenaImageUrl, config.atlasImageUrl]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    if (phase !== "result") return;

    const redirectTimer = window.setTimeout(() => {
      router.replace(`/${locale}/animal/${animal.slug}`);
    }, RESULT_REDIRECT_DELAY_MS);

    return () => window.clearTimeout(redirectTimer);
  }, [animal.slug, locale, phase, router]);

  const showNotice = useCallback((notice: FactNotice) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setFactNotice(notice);
    noticeTimerRef.current = setTimeout(() => setFactNotice(null), 4200);
  }, []);

  const finish = useCallback(
    (success: boolean) => {
      if (phaseRef.current !== "playing") return;
      phaseRef.current = "result";
      setWon(success);
      setPhase("result");
      setScore({ ...scoreRef.current });
      if (success && !completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    },
    [onComplete],
  );

  const interact = useCallback(
    (entity: ArcadeEntity) => {
      const species = config.species[entity.speciesIndex];
      const currentStage = stageForEnergy(
        scoreRef.current.energy,
        config.stageThresholds,
      );
      const result = applyEcosystemInteraction(
        scoreRef.current,
        species,
        currentStage,
      );
      scoreRef.current = result.state;
      setScore({ ...result.state });
      showNotice({ species, outcome: result.outcome });
      if (!shouldRelocateAfterInteraction(result.outcome)) return;

      const seed = performance.now() + entity.id * 23;
      entity.x =
        WORLD_PADDING +
        hashNoise(seed) * (config.worldWidth - WORLD_PADDING * 2);
      entity.y =
        WORLD_PADDING +
        hashNoise(seed + 11) * (config.worldHeight - WORLD_PADDING * 2);
    },
    [config, showNotice],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !assetsReady) return;

    let lastIdleDraw = -Infinity;
    const render = (time: number) => {
      const context = canvas.getContext("2d");
      const images = imagesRef.current;
      if (!context || !images) return;
      // Outside play nothing moves: redraw a few times a second, not 60.
      if (phaseRef.current !== "playing") {
        if (time - lastIdleDraw < 250) {
          frameRef.current = requestAnimationFrame(render);
          return;
        }
        lastIdleDraw = time;
      }
      fitCanvas(canvas);

      const delta = Math.min(
        0.035,
        Math.max(0, (time - lastFrameRef.current) / 1000),
      );
      lastFrameRef.current = time;
      if (phaseRef.current === "playing") {
        const keys = keysRef.current;
        const keyboardX =
          Number(keys.has("ArrowRight") || keys.has("d")) -
          Number(keys.has("ArrowLeft") || keys.has("a"));
        const keyboardY =
          Number(keys.has("ArrowDown") || keys.has("s")) -
          Number(keys.has("ArrowUp") || keys.has("w"));
        movePlayer(
          playerRef.current,
          keyboardX + touchDirectionRef.current.x,
          keyboardY + touchDirectionRef.current.y,
          config,
          delta,
        );
        moveEntities(entitiesRef.current, config, time, delta);

        const actionActive = time <= actionUntilRef.current;
        if (!actionActive) actionConsumedRef.current = false;
        if (actionActive && !actionConsumedRef.current) {
          const reach =
            95 +
            stageForEnergy(scoreRef.current.energy, config.stageThresholds) * 8;
          const nearest = nearestEntity(
            entitiesRef.current,
            playerRef.current,
            reach,
          );
          if (nearest) {
            actionConsumedRef.current = true;
            interact(nearest);
          }
        }

        const elapsed = (time - startedAtRef.current) / 1000;
        const secondsLeft = Math.max(
          0,
          Math.ceil(config.durationSeconds - elapsed),
        );
        if (time - lastHudUpdateRef.current > 250) {
          lastHudUpdateRef.current = time;
          setRemaining(secondsLeft);
          setScore({ ...scoreRef.current });
        }
        const success = ecosystemMissionComplete(scoreRef.current, config);
        if (success || secondsLeft === 0) {
          finish(success);
        }
      }

      drawArcadeScene(context, {
        config,
        images,
        entities: entitiesRef.current,
        player: playerRef.current,
        stage: stageForEnergy(scoreRef.current.energy, config.stageThresholds),
        actionActive: time <= actionUntilRef.current,
      });
      frameRef.current = requestAnimationFrame(render);
    };

    frameRef.current = requestAnimationFrame(render);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [assetsReady, config, finish, interact]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return bindArcadeKeyboard({
      surface: canvas,
      windowTarget: window,
      documentTarget: document,
      keys: keysRef.current,
      isPlaying: () => phaseRef.current === "playing",
      onAction: () => {
        actionUntilRef.current = performance.now() + 280;
      },
      onReset: () => {
        touchDirectionRef.current = { x: 0, y: 0 };
        actionUntilRef.current = 0;
        actionConsumedRef.current = false;
      },
    });
  }, []);

  useEffect(
    () => () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    },
    [],
  );

  const resetGame = () => {
    scoreRef.current = createEcosystemScore();
    playerRef.current = {
      x: config.worldWidth / 2,
      y: config.worldHeight / 2,
      angle: 0,
    };
    entitiesRef.current = buildEntities(config);
    startedAtRef.current = performance.now();
    lastFrameRef.current = startedAtRef.current;
    lastHudUpdateRef.current = 0;
    actionUntilRef.current = 0;
    actionConsumedRef.current = false;
    keysRef.current.clear();
    touchDirectionRef.current = { x: 0, y: 0 };
    setScore({ ...scoreRef.current });
    setRemaining(config.durationSeconds);
    setFactNotice(null);
    setWon(false);
    phaseRef.current = "playing";
    setPhase("playing");
    canvasRef.current?.focus({ preventScroll: true });
  };

  const pressDirection = (x: number, y: number) => {
    touchDirectionRef.current = { x, y };
  };

  const releaseDirection = () => {
    touchDirectionRef.current = { x: 0, y: 0 };
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-emerald-950/15 bg-[#dff6e5] text-emerald-950 shadow-[0_24px_70px_rgba(21,78,66,0.18)] dark:border-emerald-100/15 dark:bg-[#102d2a] dark:text-emerald-50">
      <div className="grid gap-3 border-b border-emerald-950/10 px-4 py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5 dark:border-emerald-100/10">
        <div>
          <h2 className="font-display text-lg font-bold sm:text-xl">
            {localize(game, "title", locale)}
          </h2>
          <p className="text-xs text-emerald-950/70 dark:text-emerald-50/70">
            {t("location")}
          </p>
        </div>
        <div className="grid grid-cols-5 gap-1 text-center text-xs sm:flex sm:gap-3">
          <HudValue label={t("time")} value={formatTime(remaining)} />
          <HudValue label={t("stage")} value={`${stage}/3`} />
          <HudValue
            label={t("adultPrey")}
            value={`${score.adultPreyCaught}/${config.adultPreyTarget}`}
          />
          <HudValue
            label={t("species")}
            value={`${score.discoveries.length}/${config.targetDiscoveries}`}
          />
          <HudValue
            label={t("balance")}
            value={`${Math.round(score.balance)}%`}
          />
        </div>
      </div>

      <div className="relative aspect-[3/2] min-h-[360px] w-full overflow-hidden bg-[#38aaa2] sm:min-h-[520px]">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          onPointerDown={() =>
            canvasRef.current?.focus({ preventScroll: true })
          }
          className="size-full touch-none outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-300"
          aria-label={t("canvasLabel")}
        />

        {!assetsReady && !assetError ? (
          <div className="absolute inset-0 grid place-items-center bg-[#dff6e5] px-6 text-center dark:bg-[#102d2a]">
            <p role="status" className="font-semibold">
              {t("loading")}
            </p>
          </div>
        ) : null}

        {assetError ? (
          <div className="absolute inset-0 grid place-items-center bg-[#dff6e5] px-6 text-center dark:bg-[#102d2a]">
            <p role="alert" className="max-w-md font-semibold">
              {t("assetError")}
            </p>
          </div>
        ) : null}

        {assetsReady && phase === "intro" ? (
          <ArcadeIntro config={config} onStart={resetGame} />
        ) : null}

        {phase === "playing" && factNotice ? (
          <FactNoticeCard notice={factNotice} locale={locale} />
        ) : null}

        {phase === "result" ? (
          <ArcadeResult
            won={won}
            score={score}
            species={discoveredSpecies}
            locale={locale}
            animalHref={`/${locale}/animal/${animal.slug}`}
          />
        ) : null}
      </div>

      {phase === "playing" ? (
        <div className="hidden items-center justify-between px-4 py-3 [@media(any-pointer:coarse)]:flex">
          <div className="pointer-events-auto grid w-32 grid-cols-3 grid-rows-3 gap-1">
            <DirectionButton
              label={t("moveUp")}
              className="col-start-2 row-start-1"
              onPress={() => pressDirection(0, -1)}
              onRelease={releaseDirection}
            >
              <ChevronUp />
            </DirectionButton>
            <DirectionButton
              label={t("moveLeft")}
              className="col-start-1 row-start-2"
              onPress={() => pressDirection(-1, 0)}
              onRelease={releaseDirection}
            >
              <ChevronLeft />
            </DirectionButton>
            <DirectionButton
              label={t("moveDown")}
              className="col-start-2 row-start-2"
              onPress={() => pressDirection(0, 1)}
              onRelease={releaseDirection}
            >
              <ChevronDown />
            </DirectionButton>
            <DirectionButton
              label={t("moveRight")}
              className="col-start-3 row-start-2"
              onPress={() => pressDirection(1, 0)}
              onRelease={releaseDirection}
            >
              <ChevronRight />
            </DirectionButton>
          </div>
          <button
            type="button"
            aria-label={t("action")}
            onPointerDown={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              actionUntilRef.current = performance.now() + 280;
            }}
            onClick={(event) => {
              if (event.detail === 0)
                actionUntilRef.current = performance.now() + 280;
            }}
            className="pointer-events-auto grid size-20 touch-none place-items-center rounded-full border-4 border-white/65 bg-amber-300 font-display text-sm font-black text-emerald-950 shadow-xl active:scale-95"
          >
            {t("actionShort")}
          </button>
        </div>
      ) : null}
      <div className="hidden items-center justify-between gap-4 px-5 py-3 text-sm sm:flex">
        <p className="text-emerald-950/70 dark:text-emerald-50/70">
          {t("desktopControls")}
        </p>
        <p className="font-semibold">
          {t("mission", {
            meals: config.adultPreyTarget,
            species: config.targetDiscoveries,
            balance: config.minimumBalance,
          })}
        </p>
      </div>
    </section>
  );
}
