"use client";

import { motion, MotionConfig } from "motion/react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { LUCKY_WHEEL_PRIZES, type LuckyWheelPrizeId } from "@/data/lucky-wheel";
import { drawSpin, type SpinDraw, spinTarget } from "@/lib/lucky-wheel";
import { cn } from "@/lib/utils";
import {
  useLuckyWheelStore,
  useLuckyWheelStoreHydrated,
} from "@/store/luckyWheelStore";

import { GameStatus, type WheelPhase } from "./GameStatus";
import type { MascotMood } from "./mascot";
import { RewardGrid } from "./RewardGrid";
import { RewardModal } from "./RewardModal";
import { SpinButton } from "./SpinButton";
import { SpinWheel } from "./SpinWheel";
import { WHEEL_FONTS } from "./wheel-fonts";
import { WheelBackdrop } from "./WheelBackdrop";
import { WheelTopBar } from "./WheelTopBar";

// Widened from the literal tuple: the page still handles an empty prize list.
const SLOTS: readonly (typeof LUCKY_WHEEL_PRIZES)[number][] =
  LUCKY_WHEEL_PRIZES;

const HUB_MOOD: Partial<Record<WheelPhase, MascotMood>> = {
  spinning: "surprised",
  won: "starry",
  error: "dizzy",
  unavailable: "sleepy",
};

interface Win {
  id: LuckyWheelPrizeId;
  slot: number;
  /** Spin number, so each win bursts the confetti again. */
  spin: number;
}

/**
 * Vòng quay may mắn: a full-screen booth game. The prize is drawn before the
 * wheel moves (`drawSpin`); the spin only plays the result back, then the
 * win is saved to the device's prize history and celebrated in a modal.
 */
export function LuckyWheelPage() {
  const t = useTranslations("luckyWheel");
  // Wait for the stored claims too, or a reload could hand out the keycap again.
  const ready = useLuckyWheelStoreHydrated();
  const claims = useLuckyWheelStore((state) => state.claims);
  const recordWin = useLuckyWheelStore((state) => state.recordWin);
  const [rotation, setRotation] = useState(0);
  const [draw, setDraw] = useState<SpinDraw | null>(null);
  const [win, setWin] = useState<Win | null>(null);
  const [failed, setFailed] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const spinButton = useRef<HTMLButtonElement>(null);

  const phase: WheelPhase = !ready
    ? "loading"
    : SLOTS.length === 0
      ? "unavailable"
      : draw
        ? "spinning"
        : failed
          ? "error"
          : win
            ? "won"
            : "idle";

  const spin = () => {
    if (phase === "spinning" || phase === "loading" || !SLOTS.length) return;
    let next: SpinDraw;
    try {
      next = drawSpin(SLOTS, claims);
    } catch {
      setFailed(true);
      return;
    }
    setFailed(false);
    setCelebrating(false);
    setDraw(next);
    setRotation(spinTarget(rotation, next.slot, SLOTS.length, next.offset));
  };

  const settle = () => {
    if (!draw) return;
    const id = SLOTS[draw.slot].id;
    recordWin(id);
    setWin((previous) => ({
      id,
      slot: draw.slot,
      spin: (previous?.spin ?? 0) + 1,
    }));
    setDraw(null);
    setCelebrating(true);
  };

  const spinLabel =
    phase === "loading"
      ? t("preparing")
      : phase === "spinning"
        ? t("spinning")
        : phase === "error"
          ? t("retry")
          : win
            ? t("spinAgain")
            : t("spin");

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          WHEEL_FONTS,
          "relative isolate min-h-svh overflow-clip bg-wheel-cream font-wheel text-wheel-brown",
        )}
      >
        <WheelBackdrop />

        <div className="mx-auto flex min-h-svh max-w-7xl flex-col px-4 pt-4 pb-8 sm:px-6 lg:px-8 lg:short:pb-4">
          <WheelTopBar />

          <main className="grid flex-1 items-center gap-x-12 gap-y-8 py-6 lg:grid-cols-[3fr_2fr] lg:short:gap-y-4 lg:short:py-2">
            <motion.header
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="lg:col-start-2 lg:self-end"
            >
              <p className="text-xs font-bold tracking-[0.16em] text-wheel-green uppercase sm:text-sm">
                {t("eyebrow")}
              </p>
              <h1 className="mt-2 font-cute text-4xl leading-[1.05] font-extrabold text-balance text-wheel-brown sm:text-5xl lg:short:text-4xl">
                {t("title")}
              </h1>
              <p className="mt-4 max-w-md text-base leading-relaxed text-wheel-brown/85 lg:short:mt-2">
                {t("intro")}
              </p>
            </motion.header>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 16 }}
              className="relative flex flex-col items-center gap-8 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:short:gap-6"
            >
              <SpinWheel
                slots={SLOTS.map(({ id }) => ({
                  id,
                  label: t(`prizes.${id}`),
                }))}
                rotation={rotation}
                winner={phase === "won" && win ? win.slot : null}
                mood={HUB_MOOD[phase] ?? "sparkle"}
                label={t("wheel", { count: SLOTS.length })}
                spinning={phase === "spinning"}
                onSettled={settle}
                className="mt-6 max-w-md lg:max-w-[min(36rem,calc(100svh-15rem))] lg:short:mt-4 lg:short:max-w-[calc(100svh-13rem)]"
              />
              <div className="relative flex w-full justify-center">
                {/* Edi cheers beside the button, clear of the wheel and its controls. */}
                <span
                  key={win?.spin ?? 0}
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute bottom-0 left-0 hidden h-44 w-36 motion-reduce:animate-none xl:block short:h-32 short:w-26",
                    phase === "won" && "animate-wheel-hop",
                  )}
                >
                  <span className="block size-full origin-bottom animate-wheel-sway bg-[url(/mascots/eneden-deer-explorer.webp)] bg-contain bg-bottom bg-no-repeat motion-reduce:animate-none" />
                </span>
                <SpinButton
                  ref={spinButton}
                  label={spinLabel}
                  busy={phase === "loading" || phase === "spinning"}
                  disabled={phase === "unavailable"}
                  inviting={phase === "idle" || phase === "won"}
                  onClick={spin}
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
              className="flex flex-col gap-6 lg:col-start-2 lg:self-start lg:short:gap-4"
            >
              <GameStatus phase={phase} prize={win?.id ?? null} />
              <RewardGrid
                highlight={phase === "won" ? (win?.id ?? null) : null}
              />
            </motion.div>
          </main>
        </div>

        <RewardModal
          prize={win?.id ?? null}
          burst={win?.spin ?? 0}
          open={celebrating}
          onClose={() => setCelebrating(false)}
          returnFocusTo={spinButton}
        />
      </div>
    </MotionConfig>
  );
}
