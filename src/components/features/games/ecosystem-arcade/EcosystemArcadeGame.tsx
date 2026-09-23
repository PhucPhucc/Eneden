"use client";

import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleDot,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { parseEcosystemArcadeConfig } from "@/lib/animal-games";
import {
  applyEcosystemInteraction,
  createEcosystemScore,
  type EcosystemInteraction,
  ecosystemMissionComplete,
  type EcosystemScore,
  fitEcosystemWorld,
  shouldRelocateAfterInteraction,
  stageForEnergy,
} from "@/lib/ecosystem-arcade";
import { bindArcadeKeyboard } from "@/lib/ecosystem-arcade-input";
import type {
  EcosystemArcadeConfig,
  EcosystemSpecies,
  GameModuleProps,
} from "@/types/game";

type GamePhase = "intro" | "playing" | "result";

interface MovingEntity {
  id: number;
  speciesIndex: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

interface PlayerState {
  x: number;
  y: number;
  angle: number;
}

interface FactNotice {
  species: EcosystemSpecies;
  outcome: EcosystemInteraction;
}

const PLAYER_SPEED = 235;
const WORLD_PADDING = 54;
const RESULT_REDIRECT_DELAY_MS = 2500;

function seededNumber(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function buildEntities(config: EcosystemArcadeConfig): MovingEntity[] {
  const speciesIndices = config.species.flatMap((species, index) =>
    species.role === "prey" ? [index, index] : [index],
  );
  return speciesIndices.map((speciesIndex, id) => {
    const angle = seededNumber(id + 19) * Math.PI * 2;
    const speed = 22 + seededNumber(id + 47) * 24;
    return {
      id,
      speciesIndex,
      x: WORLD_PADDING + seededNumber(id + 7) * (config.worldWidth - 108),
      y: WORLD_PADDING + seededNumber(id + 31) * (config.worldHeight - 108),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      phase: seededNumber(id + 71) * Math.PI * 2,
    };
  });
}

function spriteSize(species: EcosystemSpecies) {
  if (species.role === "observe") return 76;
  if (species.role === "hazard") return 94;
  if (species.role === "rival") return 82;
  return species.minimumStage === 2 ? 68 : 54;
}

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
  const playerRef = useRef<PlayerState>({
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
  const imagesRef = useRef<{
    arena: HTMLImageElement;
    atlas: HTMLImageElement;
  } | null>(null);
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
    (entity: MovingEntity) => {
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
        seededNumber(seed) * (config.worldWidth - WORLD_PADDING * 2);
      entity.y =
        WORLD_PADDING +
        seededNumber(seed + 11) * (config.worldHeight - WORLD_PADDING * 2);
    },
    [config, showNotice],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !assetsReady) return;

    const drawSprite = (
      context: CanvasRenderingContext2D,
      atlas: HTMLImageElement,
      spriteIndex: number,
      x: number,
      y: number,
      size: number,
      angle: number,
    ) => {
      const cellWidth = atlas.width / config.atlasColumns;
      const cellHeight = atlas.height / config.atlasRows;
      const column = spriteIndex % config.atlasColumns;
      const row = Math.floor(spriteIndex / config.atlasColumns);
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.drawImage(
        atlas,
        column * cellWidth,
        row * cellHeight,
        cellWidth,
        cellHeight,
        -size / 2,
        -size / 2,
        size,
        size,
      );
      context.restore();
    };

    const render = (time: number) => {
      const context = canvas.getContext("2d");
      const images = imagesRef.current;
      if (!context || !images) return;
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const targetWidth = Math.max(1, Math.round(bounds.width * pixelRatio));
      const targetHeight = Math.max(1, Math.round(bounds.height * pixelRatio));
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }
      const { scale, offsetX, offsetY } = fitEcosystemWorld(
        canvas.width,
        canvas.height,
        config.worldWidth,
        config.worldHeight,
      );
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(scale, 0, 0, scale, offsetX, offsetY);
      context.drawImage(
        images.arena,
        0,
        0,
        config.worldWidth,
        config.worldHeight,
      );

      const delta = Math.min(
        0.035,
        Math.max(0, (time - lastFrameRef.current) / 1000),
      );
      lastFrameRef.current = time;
      if (phaseRef.current === "playing") {
        const keyboardX =
          Number(
            keysRef.current.has("ArrowRight") || keysRef.current.has("d"),
          ) -
          Number(keysRef.current.has("ArrowLeft") || keysRef.current.has("a"));
        const keyboardY =
          Number(keysRef.current.has("ArrowDown") || keysRef.current.has("s")) -
          Number(keysRef.current.has("ArrowUp") || keysRef.current.has("w"));
        let dx = keyboardX + touchDirectionRef.current.x;
        let dy = keyboardY + touchDirectionRef.current.y;
        const length = Math.hypot(dx, dy);
        if (length > 0) {
          dx /= length;
          dy /= length;
          playerRef.current.x = Math.min(
            config.worldWidth - WORLD_PADDING,
            Math.max(
              WORLD_PADDING,
              playerRef.current.x + dx * PLAYER_SPEED * delta,
            ),
          );
          playerRef.current.y = Math.min(
            config.worldHeight - WORLD_PADDING,
            Math.max(
              WORLD_PADDING,
              playerRef.current.y + dy * PLAYER_SPEED * delta,
            ),
          );
          playerRef.current.angle = Math.atan2(dy, dx) + Math.PI / 2;
        }

        for (const entity of entitiesRef.current) {
          entity.x += entity.vx * delta;
          entity.y +=
            entity.vy * delta + Math.sin(time / 750 + entity.phase) * 5 * delta;
          if (
            entity.x < WORLD_PADDING ||
            entity.x > config.worldWidth - WORLD_PADDING
          ) {
            entity.vx *= -1;
            entity.x = Math.min(
              config.worldWidth - WORLD_PADDING,
              Math.max(WORLD_PADDING, entity.x),
            );
          }
          if (
            entity.y < WORLD_PADDING ||
            entity.y > config.worldHeight - WORLD_PADDING
          ) {
            entity.vy *= -1;
            entity.y = Math.min(
              config.worldHeight - WORLD_PADDING,
              Math.max(WORLD_PADDING, entity.y),
            );
          }
        }

        const actionActive = time <= actionUntilRef.current;
        if (!actionActive) actionConsumedRef.current = false;
        if (actionActive && !actionConsumedRef.current) {
          const player = playerRef.current;
          const nearest = entitiesRef.current
            .map((entity) => ({
              entity,
              distance: Math.hypot(entity.x - player.x, entity.y - player.y),
            }))
            .filter(
              (entry) =>
                entry.distance <
                95 +
                  stageForEnergy(
                    scoreRef.current.energy,
                    config.stageThresholds,
                  ) *
                    8,
            )
            .sort((a, b) => a.distance - b.distance)[0];
          if (nearest) {
            actionConsumedRef.current = true;
            interact(nearest.entity);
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

      for (const entity of entitiesRef.current) {
        const species = config.species[entity.speciesIndex];
        const size = spriteSize(species);
        const angle = Math.atan2(entity.vy, entity.vx) + Math.PI / 2;
        if (species.role === "observe") {
          context.save();
          context.globalAlpha = 0.24;
          context.fillStyle = "#fef3c7";
          context.beginPath();
          context.arc(entity.x, entity.y, size * 0.58, 0, Math.PI * 2);
          context.fill();
          context.restore();
        }
        drawSprite(
          context,
          images.atlas,
          species.spriteIndex,
          entity.x,
          entity.y,
          size,
          angle,
        );
      }

      const currentStage = stageForEnergy(
        scoreRef.current.energy,
        config.stageThresholds,
      );
      const playerSize = 80 + currentStage * 18;
      if (time <= actionUntilRef.current) {
        context.save();
        context.strokeStyle = "rgba(255, 248, 220, 0.85)";
        context.lineWidth = 8;
        context.beginPath();
        context.arc(
          playerRef.current.x,
          playerRef.current.y,
          playerSize * 0.72,
          0,
          Math.PI * 2,
        );
        context.stroke();
        context.restore();
      }
      drawSprite(
        context,
        images.atlas,
        config.playerSpriteIndices[currentStage - 1],
        playerRef.current.x,
        playerRef.current.y,
        playerSize,
        playerRef.current.angle,
      );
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

  const localizedName = (species: EcosystemSpecies) =>
    locale === "vi" ? species.nameVi : species.nameEn;
  const localizedFact = (species: EcosystemSpecies) =>
    locale === "vi" ? species.factVi : species.factEn;

  return (
    <section className="overflow-hidden rounded-3xl border border-emerald-950/15 bg-[#dff6e5] text-emerald-950 shadow-[0_24px_70px_rgba(21,78,66,0.18)] dark:border-emerald-100/15 dark:bg-[#102d2a] dark:text-emerald-50">
      <div className="grid gap-3 border-b border-emerald-950/10 px-4 py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5 dark:border-emerald-100/10">
        <div>
          <h2 className="font-display text-lg font-bold sm:text-xl">
            {locale === "vi" ? game.titleVi : game.titleEn}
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
          <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-emerald-950/72 p-4 backdrop-blur-sm">
            <div className="my-auto w-full max-w-xl rounded-3xl border border-white/20 bg-[#f4fff4] p-5 text-emerald-950 shadow-2xl sm:p-7 dark:bg-[#173b35] dark:text-emerald-50">
              <div className="mb-4 flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-amber-300 text-emerald-950">
                  <Sparkles aria-hidden className="size-6" />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-bold">
                    {t("introTitle")}
                  </h3>
                  <p className="text-sm opacity-75">{t("introContext")}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed sm:text-base">
                {t("introDescription", {
                  meals: config.adultPreyTarget,
                  species: config.targetDiscoveries,
                  balance: config.minimumBalance,
                })}
              </p>
              <div className="mt-5 grid gap-2 text-sm sm:grid-cols-3">
                <IntroRule icon={<CircleDot />} text={t("ruleHunt")} />
                <IntroRule icon={<BookOpen />} text={t("ruleLearn")} />
                <IntroRule icon={<ShieldCheck />} text={t("ruleProtect")} />
              </div>
              <Button
                type="button"
                onClick={resetGame}
                className="mt-6 min-h-12 w-full bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-amber-300 dark:text-emerald-950 dark:hover:bg-amber-200"
              >
                {t("start")}
              </Button>
            </div>
          </div>
        ) : null}

        {phase === "playing" && factNotice ? (
          <div
            role="status"
            className="absolute top-3 right-3 left-3 mx-auto max-w-xl rounded-2xl border border-white/35 bg-emerald-950/88 p-4 text-white shadow-xl backdrop-blur-md"
          >
            <div className="flex items-start gap-3">
              <BookOpen
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-amber-300"
              />
              <div>
                <p className="font-bold">
                  {localizedName(factNotice.species)}
                  <span className="ml-2 font-body text-xs font-normal italic opacity-75">
                    {factNotice.species.scientificName}
                  </span>
                </p>
                <p className="mt-1 text-sm leading-snug">
                  {localizedFact(factNotice.species)}
                </p>
                <p className="mt-2 text-xs font-semibold text-amber-200">
                  {t(`outcome.${factNotice.outcome}`)}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {phase === "result" ? (
          <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-emerald-950/78 p-4 backdrop-blur-sm">
            <div className="my-auto w-full max-w-2xl rounded-3xl border border-white/20 bg-[#f4fff4] p-5 text-emerald-950 shadow-2xl sm:p-7 dark:bg-[#173b35] dark:text-emerald-50">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-emerald-700 dark:text-amber-300">
                    {won ? t("resultSuccess") : t("resultTryAgain")}
                  </p>
                  <h3 className="font-display text-2xl font-bold sm:text-3xl">
                    {won ? t("successTitle") : t("retryTitle")}
                  </h3>
                </div>
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amber-300 text-emerald-950">
                  {won ? <ShieldCheck aria-hidden /> : <BookOpen aria-hidden />}
                </span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <ResultValue label={t("survival")} value={score.survival} />
                <ResultValue label={t("knowledge")} value={score.knowledge} />
                <ResultValue
                  label={t("conservation")}
                  value={score.conservation}
                />
              </div>
              <div className="mt-5">
                <p className="text-sm font-bold">{t("fieldGuide")}</p>
                <div className="mt-2 flex max-h-28 flex-wrap gap-2 overflow-y-auto">
                  {discoveredSpecies.map((species) => (
                    <Link
                      key={species.id}
                      href={species.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-emerald-900/15 bg-white/70 px-3 py-1.5 text-xs font-semibold hover:border-emerald-700 dark:border-white/15 dark:bg-white/5"
                    >
                      {localizedName(species)}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="mt-6">
                <p
                  role="status"
                  className="mb-3 text-center text-sm opacity-75"
                >
                  {t("redirectingToAnimal")}
                </p>
                <Button
                  asChild
                  className="min-h-12 w-full bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-amber-300 dark:text-emerald-950 dark:hover:bg-amber-200"
                >
                  <Link href={`/${locale}/animal/${animal.slug}`}>
                    {t("viewAnimal")}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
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

function HudValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/55 px-2 py-1.5 dark:bg-white/8 sm:min-w-20">
      <p className="font-display text-sm font-black sm:text-base">{value}</p>
      <p className="text-[10px] opacity-65">{label}</p>
    </div>
  );
}

function ResultValue({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-emerald-900/8 p-3 dark:bg-white/7">
      <p className="font-display text-2xl font-black">{value}</p>
      <p className="text-xs opacity-70">{label}</p>
    </div>
  );
}

function IntroRule({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-emerald-900/7 p-3 dark:bg-white/7">
      <span className="[&_svg]:size-5">{icon}</span>
      <span>{text}</span>
    </div>
  );
}

function DirectionButton({
  label,
  className,
  onPress,
  onRelease,
  children,
}: {
  label: string;
  className: string;
  onPress: () => void;
  onRelease: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);
        onPress();
      }}
      onPointerUp={onRelease}
      onPointerCancel={onRelease}
      onLostPointerCapture={onRelease}
      className={`${className} grid size-10 touch-none place-items-center rounded-xl border border-white/55 bg-emerald-950/78 text-white shadow-lg active:scale-95`}
    >
      {children}
    </button>
  );
}
