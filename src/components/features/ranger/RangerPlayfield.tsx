"use client";

import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { type RefObject, useEffect, useRef, useState } from "react";

import { useGameCanvas } from "@/components/features/games/adventure/use-game-canvas";
import { INK_SHADOW, StickerButton } from "@/components/ui/journal";
import { PHOTO, TRAPS } from "@/data/ranger";
import {
  COARSE_POINTER_QUERY,
  REDUCED_MOTION_QUERY,
  useMediaQuery,
} from "@/hooks/use-media-query";
import { localize } from "@/lib/locale-text";
import { isQuiet } from "@/lib/ranger-ai";
import {
  type ActionTarget,
  actionTarget,
  clearTrap,
  deliverFollowers,
  type Expedition,
  type ExpeditionSummary,
  type ExpeditionWorld,
  gameHour,
  isExpeditionOver,
  isNight,
  stepExpedition,
  summarizeExpedition,
  takePhoto,
  takeRescue,
} from "@/lib/ranger-expedition";
import { bindRangerKeyboard, keyboardMove } from "@/lib/ranger-input";
import { clampInput } from "@/lib/ranger-world";
import { cn } from "@/lib/utils";
import type { Animal, AnimalThreatKind } from "@/types/animal";
import type { TrapKind } from "@/types/ranger";

import { CareDialog, FactNote, RescueDialog } from "./EncounterDialog";
import {
  drawRangerScene,
  type RangerImages,
  type SceneCache,
} from "./ranger-renderer";
import { ActionButton, TouchJoystick } from "./TouchControls";

type Dialog =
  | { kind: "rescue"; slug: string; trap: TrapKind; threat: AnimalThreatKind }
  | { kind: "care"; slugs: string[] };

type Notice =
  | { kind: "fact"; slug: string; trap: TrapKind; threat: AnimalThreatKind }
  | { kind: "photo"; slug: string; isNew: boolean }
  | { kind: "rescue"; slug: string; follows: boolean }
  | { kind: "sneak" }
  | { kind: "night" };

interface Hud {
  hour: number;
  cleared: number;
  total: number;
  following: string[];
  target: { kind: ActionTarget["kind"]; slug?: string; trap?: TrapKind } | null;
}

const HUD_EVERY_MS = 200;
const NOTICE_MS = 6500;
const SNEAK_NOTICE_GAP_MS = 15_000;

function readHud(expedition: Expedition, target: ActionTarget | null): Hud {
  return {
    hour: gameHour(expedition.elapsed),
    cleared: expedition.stats.trapsCleared,
    total: expedition.traps.length,
    following: expedition.followers.map(({ slug }) => slug),
    target: target
      ? {
          kind: target.kind,
          slug: target.kind === "photo" ? target.critter.slug : undefined,
          trap: target.kind === "trap" ? target.trap.kind : undefined,
        }
      : null,
  };
}

const targetKey = (target: ActionTarget | null) =>
  !target
    ? ""
    : target.kind === "trap"
      ? `trap:${target.trap.id}`
      : target.kind === "photo"
        ? `photo:${target.critter.id}`
        : "station";

function clock(hour: number) {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour % 1) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * One expedition on the canvas. The expedition object is mutated in place
 * by the frame loop; React state only mirrors the HUD a few times a second
 * and holds dialogs, which pause the world.
 */
export function RangerPlayfield({
  expedition: initial,
  world,
  animals,
  images,
  albumHas,
  onFinish,
}: {
  expedition: Expedition;
  world: ExpeditionWorld;
  animals: Animal[];
  images: RefObject<RangerImages>;
  albumHas: (slug: string) => boolean;
  onFinish: (summary: ExpeditionSummary) => void;
}) {
  const t = useTranslations("ranger");
  const locale = useLocale();
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const coarse = useMediaQuery(COARSE_POINTER_QUERY);
  // Hybrid devices and some browsers don't report a coarse pointer: the
  // first touch on the game turns the on-screen controls on too.
  const [touched, setTouched] = useState(false);
  const touch = coarse || touched;
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const expeditionRef = useRef(initial);
  const keysRef = useRef(new Set<string>());
  const stickRef = useRef({ x: 0, y: 0 });
  const heldRef = useRef(false);
  const holdRef = useRef({ key: "", progress: 0, consumed: false });
  const cacheRef = useRef<SceneCache>({});
  const timeRef = useRef(0);
  const hudAtRef = useRef(0);
  const finishedRef = useRef(false);
  const pausedRef = useRef(false);
  const flagsRef = useRef({ night: false, sneakAt: -Infinity });
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [hud, setHud] = useState<Hud>(() => readHud(initial, null));

  const bySlug = (slug: string) =>
    animals.find((animal) => animal.slug === slug);
  const nameOf = (slug: string) => {
    const animal = bySlug(slug);
    return animal ? localize(animal, "name", locale) : slug;
  };

  const showNotice = (next: Notice) => {
    clearTimeout(noticeTimer.current);
    setNotice(next);
    noticeTimer.current = setTimeout(() => setNotice(null), NOTICE_MS);
  };

  const openDialog = (next: Dialog | null) => {
    pausedRef.current = next !== null;
    heldRef.current = false;
    setDialog(next);
    if (!next) canvasRef.current?.focus({ preventScroll: true });
  };

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish(summarizeExpedition(expeditionRef.current));
  };

  const perform = (target: ActionTarget) => {
    const expedition = expeditionRef.current;
    if (target.kind === "trap") {
      const { trap } = target;
      const caught = clearTrap(expedition, trap.id);
      // A species missing from the catalog can't be shown, so it is a fact only.
      if (caught && bySlug(caught)) {
        openDialog({
          kind: "rescue",
          slug: caught,
          trap: trap.kind,
          threat: trap.threat,
        });
      } else {
        showNotice({
          kind: "fact",
          slug: trap.factSlug,
          trap: trap.kind,
          threat: trap.threat,
        });
      }
    } else if (target.kind === "photo") {
      const { isNew } = takePhoto(expedition, target.critter, albumHas);
      showNotice({ kind: "photo", slug: target.critter.slug, isNew });
    } else {
      const delivered = deliverFollowers(expedition);
      if (delivered.length)
        openDialog({ kind: "care", slugs: delivered.map(({ slug }) => slug) });
    }
  };

  const running = dialog === null;
  useGameCanvas(canvasRef, running, (ctx, width, height, dt) => {
    const expedition = expeditionRef.current;
    timeRef.current += dt || 1 / 60;

    if (dt > 0) {
      const keyboard = keyboardMove(keysRef.current);
      const stick = stickRef.current;
      const useStick = Math.hypot(stick.x, stick.y) > 0.15;
      const direction = clampInput(
        useStick ? stick.x : keyboard.x,
        useStick ? stick.y : keyboard.y,
      );
      const pace = useStick
        ? direction.magnitude < 0.65
          ? 0.5
          : 1
        : keyboard.pace;
      stepExpedition(
        expedition,
        world,
        {
          x: direction.x,
          y: direction.y,
          pace: direction.magnitude ? pace : 0,
        },
        dt,
      );
    }

    const target = actionTarget(expedition, world.map);
    const hold = holdRef.current;
    const key = targetKey(target);
    if (key !== hold.key) {
      hold.key = key;
      hold.progress = 0;
    }
    if (!heldRef.current) {
      hold.consumed = false;
      hold.progress = 0;
    } else if (target && !hold.consumed && dt > 0) {
      const seconds =
        target.kind === "trap"
          ? TRAPS.clearSeconds
          : target.kind === "photo"
            ? PHOTO.holdSeconds
            : 0;
      hold.progress = seconds ? hold.progress + dt / seconds : 1;
      if (hold.progress >= 1) {
        hold.consumed = true;
        hold.progress = 0;
        perform(target);
      }
    }

    drawRangerScene(
      ctx,
      width,
      height,
      {
        expedition,
        map: world.map,
        images: images.current,
        time: timeRef.current,
        target,
        hold: hold.progress,
        reducedMotion,
      },
      cacheRef.current,
    );

    const now = performance.now();
    // Also while paused, so the HUD behind a dialog shows the cleared trap.
    if (now - hudAtRef.current > HUD_EVERY_MS) {
      hudAtRef.current = now;
      setHud(readHud(expedition, target));
    }
    if (dt <= 0) return;
    const hour = gameHour(expedition.elapsed);
    const flags = flagsRef.current;
    if (!flags.night && isNight(hour) && hour > 12) {
      flags.night = true;
      showNotice({ kind: "night" });
    }
    const startled = expedition.critters.some(
      ({ mood, timer }) => mood === "flee" && timer > 2,
    );
    if (
      startled &&
      !isQuiet(expedition.player) &&
      now - flags.sneakAt > SNEAK_NOTICE_GAP_MS
    ) {
      flags.sneakAt = now;
      showNotice({ kind: "sneak" });
    }
    if (isExpeditionOver(expedition)) finish();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.focus({ preventScroll: true });
    // Bring the whole game into view, below the sticky nav (`scroll-mt-*`).
    frameRef.current?.scrollIntoView({ block: "start" });
    return bindRangerKeyboard({
      surface: canvas,
      windowTarget: window,
      documentTarget: document,
      keys: keysRef.current,
      isPlaying: () => !pausedRef.current,
      onAction: (held) => {
        heldRef.current = held;
      },
    });
  }, []);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  const prompt = hud.target
    ? hud.target.kind === "trap"
      ? t("hud.prompt.trap", { trap: t(`traps.${hud.target.trap ?? "snare"}`) })
      : hud.target.kind === "photo"
        ? t("hud.prompt.photo", { name: nameOf(hud.target.slug ?? "") })
        : t("hud.prompt.station")
    : null;
  const night = isNight(hud.hour);
  const rescueAnimal =
    dialog?.kind === "rescue" ? bySlug(dialog.slug) : undefined;

  return (
    <div
      ref={frameRef}
      onPointerDown={(event) => {
        if (event.pointerType === "touch") setTouched(true);
      }}
      className={cn(
        "relative h-[calc(100svh-7.5rem)] max-h-[760px] min-h-[420px] w-full scroll-mt-24 overflow-hidden rounded-3xl border-2 border-ink bg-[#2f5a2a] md:scroll-mt-28",
        INK_SHADOW.lg,
      )}
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label={t("title")}
        className="block size-full touch-none outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-inset"
      />

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2 sm:p-3">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper-card px-2.5 py-0.5 font-cute text-xs font-bold text-ink sm:px-3 sm:py-1 sm:text-sm">
            {night ? (
              <Moon className="size-4" aria-hidden />
            ) : (
              <Sun className="size-4" aria-hidden />
            )}
            {clock(hud.hour)}
          </span>
          <span className="rounded-full border-2 border-ink bg-paper-card px-2.5 py-0.5 font-cute text-xs font-bold text-ink sm:px-3 sm:py-1 sm:text-sm">
            {t("hud.traps", { cleared: hud.cleared, total: hud.total })}
          </span>
          {hud.following.length ? (
            <span className="rounded-full border-2 border-ink bg-accent px-2.5 py-0.5 font-cute text-xs font-bold text-ink sm:px-3 sm:py-1 sm:text-sm">
              {t("hud.following")}
              {": "}
              {hud.following.map(nameOf).join(", ")}
            </span>
          ) : null}
        </div>
        <StickerButton
          size="sm"
          className="pointer-events-auto"
          onClick={finish}
        >
          {t("hud.end")}
        </StickerButton>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-14 flex justify-center px-3 sm:top-16">
        <AnimatePresence>
          {notice?.kind === "fact" ? (
            <FactNote
              key="fact"
              animal={bySlug(notice.slug)}
              trap={notice.trap}
              threat={notice.threat}
              onClose={() => setNotice(null)}
            />
          ) : notice ? (
            <motion.p
              key={notice.kind}
              role="status"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn(
                "rounded-full border-2 border-ink px-4 py-1.5 text-center font-cute text-sm font-bold text-ink",
                notice.kind === "photo" && notice.isNew
                  ? "bg-accent"
                  : "bg-paper-card",
              )}
            >
              {notice.kind === "photo"
                ? `${t("photo.taken", { name: nameOf(notice.slug) })}${notice.isNew ? ` · ${t("photo.new")}` : ""}`
                : notice.kind === "rescue"
                  ? t(notice.follows ? "rescue.follows" : "rescue.teammate", {
                      name: nameOf(notice.slug),
                    })
                  : notice.kind === "sneak"
                    ? t("hud.sneak")
                    : t("hud.night")}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3">
        {touch ? (
          <div className="pointer-events-auto">
            <TouchJoystick
              label={t("hud.joystick")}
              onMove={(x, y) => {
                stickRef.current = { x, y };
              }}
            />
          </div>
        ) : (
          <span />
        )}
        <p
          aria-live="polite"
          className="mb-1 rounded-full bg-ink/70 px-3 py-1 text-center text-xs text-paper-card sm:text-sm"
        >
          {prompt ?? (touch ? "" : t("hud.hint"))}
        </p>
        {touch ? (
          <div className="pointer-events-auto">
            <ActionButton
              label={prompt ?? t("hud.action")}
              active={prompt !== null}
              onHold={(held) => {
                heldRef.current = held;
              }}
            />
          </div>
        ) : (
          <span />
        )}
      </div>

      {dialog?.kind === "rescue" && rescueAnimal ? (
        <RescueDialog
          animal={rescueAnimal}
          trap={dialog.trap}
          threat={dialog.threat}
          onDone={(right) => {
            const result = takeRescue(
              expeditionRef.current,
              dialog.slug,
              right,
            );
            openDialog(null);
            showNotice({
              kind: "rescue",
              slug: dialog.slug,
              follows: result === "follows",
            });
          }}
        />
      ) : null}
      {dialog?.kind === "care" ? (
        <CareDialog
          animals={dialog.slugs.flatMap((slug) => bySlug(slug) ?? [])}
          onDone={() => openDialog(null)}
        />
      ) : null}
    </div>
  );
}
