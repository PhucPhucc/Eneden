"use client";

import {
  BookOpen,
  Home,
  Lock,
  Music,
  Navigation,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Trash2,
  Trophy,
  Type,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useEffect, useState } from "react";

import {
  chip,
  INK_SHADOW,
  ProgressBar,
  StickerButton,
  stickerButton,
} from "@/components/ui/journal";
import { ENDINGS } from "@/data/so-tay/endings";
import { REDUCED_MOTION_QUERY, useMediaQuery } from "@/hooks/use-media-query";
import { locales } from "@/i18n/config";
import { type GameSettings, TEXT_SPEEDS } from "@/lib/so-tay-settings";
import { cn } from "@/lib/utils";

import { HAND } from "./notebook-theme";

/**
 * The screens around the world of "Sổ Tay Của Ngoại": loading, the main
 * menu with its painted backdrop, settings, the endings collection, the
 * new-game confirmation and the pause menu.
 */

const SPRITES = "/images/games/so-tay/sprites";
const DANCE_FRAMES = [1, 2, 3, 4].map(
  (n) => `${SPRITES}/seu-dau-do_mua-${n}.webp`,
);
const UT_SIDE = `${SPRITES}/ut-gai_nghieng.webp`;
/** Images the menu shows; loading waits for them. */
export const MENU_IMAGES = [...DANCE_FRAMES, UT_SIDE];

/** Edi's head from the mascot sheet (centre cell), floating. */
function EdiHead({ className }: { className?: string }) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  return (
    <motion.span
      aria-hidden
      animate={reducedMotion ? undefined : { y: [0, -8, 0] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      className={cn(
        "block bg-[url(/mascots/eneden-deer-directions.webp)] bg-size-[300%_300%] bg-position-[50%_50%] bg-no-repeat drop-shadow-[0_0_18px_rgba(210,240,200,.55)]",
        className,
      )}
    />
  );
}

const LOADING_TIPS = ["sneak", "notebook", "hold", "wait", "esc"] as const;
const TIP_MS = 2600;

/** Loading: Edi, a progress bar and a gameplay tip. */
export function LoadingScreen({
  loaded,
  total,
}: {
  loaded: number;
  total: number;
}) {
  const t = useTranslations("soTay.loading");
  // Tips take turns (the same first one on server and client).
  const [tip, setTip] = useState(0);
  useEffect(() => {
    const timer = setInterval(
      () => setTip((current) => (current + 1) % LOADING_TIPS.length),
      TIP_MS,
    );
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="grid size-full place-items-center bg-[#1f2e1a] p-6 text-[#f3ecd8]">
      <div className="grid w-full max-w-sm justify-items-center gap-5 text-center">
        <EdiHead className="size-28" />
        <p className="font-cute text-2xl font-bold">{t("title")}</p>
        <ProgressBar
          value={loaded}
          max={total}
          label={t("title")}
          className="h-3 w-full border-[#f3ecd8]/60 bg-[#2c3f25]"
        />
        <p className={cn(HAND, "text-lg leading-snug text-[#f3ecd8]/80")}>
          <span className="font-sans text-xs font-semibold tracking-widest uppercase opacity-70">
            {t("tip")}
          </span>
          <br />
          {t(`tips.${LOADING_TIPS[tip]}`)}
        </p>
      </div>
    </div>
  );
}

/** The crane's dance, four frames on a loop (one still frame with reduced motion). */
function CraneDance({ className }: { className?: string }) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(
      () => setFrame((current) => (current + 1) % DANCE_FRAMES.length),
      220,
    );
    return () => clearInterval(timer);
  }, [reducedMotion]);
  return (
    <img
      src={DANCE_FRAMES[reducedMotion ? 0 : frame]}
      alt=""
      aria-hidden
      className={cn("object-contain", className)}
    />
  );
}

/** Dawn over the sedge fields: sky, a cajuput tree line, water, the crane and Út. */
function MenuBackdrop() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#f8e6bb_0%,#f2d8a6_34%,#dbe4bf_56%,#9cc46a_57%,#7fae4f_78%,#5d8f3e_100%)]" />
      <div className="absolute top-[12%] left-1/2 size-40 -translate-x-1/2 rounded-full bg-[#fff3cf] opacity-80 blur-sm" />
      {/* The cajuput forest on the horizon. */}
      <svg
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-[47%] h-[11%] w-full fill-[#4f7a3a] opacity-80"
      >
        <path d="M0 120 V70 Q20 40 40 62 Q60 30 85 58 Q110 24 140 55 Q165 38 190 60 Q220 20 250 52 Q280 34 310 58 Q340 28 372 54 Q400 40 430 60 Q460 22 495 50 Q520 36 548 58 Q580 26 612 52 Q640 40 668 60 Q700 24 735 54 Q760 36 790 58 Q820 30 852 52 Q880 42 910 60 Q940 26 975 52 Q1000 38 1030 58 Q1060 30 1092 54 Q1120 40 1150 60 Q1175 36 1200 56 V120 Z" />
      </svg>
      {/* Water channel along the bottom. */}
      <div className="absolute inset-x-0 bottom-0 h-[16%] bg-[linear-gradient(180deg,#5b9fb6,#4a8ea6)]">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_70px,rgba(255,255,255,.25)_70px_110px,transparent_110px_190px)] [mask-image:linear-gradient(180deg,transparent,#000_30%,transparent)]" />
      </div>
      <CraneDance className="absolute -right-[8%] bottom-[11%] h-[26%] max-h-[420px] opacity-90 drop-shadow-[0_10px_8px_rgba(30,40,20,.25)] sm:right-[10%] sm:h-[48%] sm:opacity-100" />
      <img
        src={UT_SIDE}
        alt=""
        className="absolute bottom-[12%] left-[6%] hidden h-[32%] max-h-[280px] -scale-x-100 drop-shadow-[0_10px_8px_rgba(30,40,20,.25)] sm:block sm:left-[12%]"
      />
      <EdiHead className="absolute bottom-[38%] left-[4%] hidden size-20 sm:block sm:left-[9%]" />
    </div>
  );
}

const MENU_BUTTON = "w-60 justify-center text-base";

/** Title in the middle, the menu below it, over the painted dawn. */
export function MainMenu({
  canContinue,
  onContinue,
  onNewGame,
  onEndings,
  onSettings,
  children,
}: {
  canContinue: boolean;
  onContinue: () => void;
  onNewGame: () => void;
  onEndings: () => void;
  onSettings: () => void;
  /** A panel open over the menu (settings, endings, confirmation). */
  children?: ReactNode;
}) {
  const t = useTranslations("soTay.menu");
  const locale = useLocale();
  return (
    <div className="relative size-full">
      <MenuBackdrop />
      <div className="relative grid size-full place-items-center p-6">
        <div className="grid justify-items-center gap-6 text-center">
          <div className="grid gap-2">
            <h1 className="font-cute text-5xl leading-none font-extrabold text-ink drop-shadow-[0_2px_0_rgba(255,250,235,.8)] sm:text-7xl">
              {t("title")}
            </h1>
            <p className={cn(HAND, "text-xl text-[#2c6b66] sm:text-2xl")}>
              {t("chapter")}
            </p>
          </div>
          <nav className="grid justify-items-center gap-3">
            {canContinue ? (
              <StickerButton
                tone="primary"
                className={MENU_BUTTON}
                onClick={onContinue}
                autoFocus
              >
                <Play className="size-4" aria-hidden />
                {t("continue")}
              </StickerButton>
            ) : null}
            <StickerButton
              tone={canContinue ? undefined : "primary"}
              className={MENU_BUTTON}
              onClick={onNewGame}
              autoFocus={!canContinue}
            >
              <Sparkles className="size-4" aria-hidden />
              {t("newGame")}
            </StickerButton>
            <StickerButton className={MENU_BUTTON} onClick={onEndings}>
              <Trophy className="size-4" aria-hidden />
              {t("endings")}
            </StickerButton>
            <StickerButton className={MENU_BUTTON} onClick={onSettings}>
              <Settings className="size-4" aria-hidden />
              {t("settings")}
            </StickerButton>
          </nav>
        </div>
      </div>
      <Link
        href={`/${locale}`}
        className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-paper-card/85 px-3 py-1 font-cute text-sm font-semibold text-ink hover:underline"
      >
        <Home className="size-4" aria-hidden />
        {t("backToSite")}
      </Link>
      {children}
    </div>
  );
}

/** A paper card over a dimmed screen, closed with Escape or its button. */
function Panel({
  title,
  icon,
  onClose,
  children,
  className,
}: {
  title: string;
  icon: ReactNode;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  const t = useTranslations("soTay.menu");
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="absolute inset-0 z-40 grid place-items-center bg-ink/45 p-3 sm:p-6">
      <section
        role="dialog"
        aria-modal
        aria-label={title}
        className={cn(
          "grid max-h-full w-full max-w-md gap-4 overflow-y-auto rounded-3xl border-2 border-ink bg-paper-card p-5 sm:p-6",
          INK_SHADOW.lg,
          className,
        )}
      >
        <header className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-cute text-2xl font-extrabold text-ink">
            {icon}
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("back")}
            className={stickerButton({ size: "sm" })}
          >
            <X className="size-4" aria-hidden />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}

/** Music level (kept for the music to come), text speed, language, erase. */
export function SettingsPanel({
  settings,
  onChange,
  onErase,
  onClose,
}: {
  settings: GameSettings;
  onChange: (settings: Partial<GameSettings>) => void;
  onErase: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("soTay.settings");
  const locale = useLocale();
  const [arming, setArming] = useState(false);
  const [erased, setErased] = useState(false);
  const percent = Math.round(settings.musicVolume * 100);
  const formatPercent = new Intl.NumberFormat(locale, { style: "percent" });

  return (
    <Panel
      title={t("title")}
      icon={<Settings className="size-6" aria-hidden />}
      onClose={onClose}
    >
      <div className="grid gap-2">
        <label
          htmlFor="so-tay-music"
          className="flex items-center justify-between gap-3 font-cute font-bold text-ink"
        >
          <span className="flex items-center gap-2">
            <Music className="size-4" aria-hidden />
            {t("music")}
          </span>
          <span className="text-sm text-ink/70 tabular-nums">
            {formatPercent.format(settings.musicVolume)}
          </span>
        </label>
        <input
          id="so-tay-music"
          type="range"
          min={0}
          max={100}
          step={5}
          value={percent}
          onChange={(event) =>
            onChange({ musicVolume: Number(event.target.value) / 100 })
          }
          className="w-full accent-primary"
        />
        <p className="text-xs text-ink/60">{t("musicSoon")}</p>
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-2 flex items-center gap-2 font-cute font-bold text-ink">
          <Type className="size-4" aria-hidden />
          {t("textSpeed")}
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {TEXT_SPEEDS.map((speed) => (
            <button
              key={speed}
              type="button"
              aria-pressed={settings.textSpeed === speed}
              onClick={() => onChange({ textSpeed: speed })}
              className={chip({
                variant: "toggle",
                selected: settings.textSpeed === speed,
              })}
            >
              {t(`speeds.${speed}`)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-2">
        <legend className="mb-2 flex items-center gap-2 font-cute font-bold text-ink">
          <Navigation className="size-4" aria-hidden />
          {t("guide")}
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {[true, false].map((on) => (
            <button
              key={String(on)}
              type="button"
              aria-pressed={settings.guide === on}
              onClick={() => onChange({ guide: on })}
              className={chip({
                variant: "toggle",
                selected: settings.guide === on,
              })}
            >
              {t(on ? "guideOn" : "guideOff")}
            </button>
          ))}
        </div>
        <p className="text-xs text-ink/60">{t("guideHint")}</p>
      </fieldset>

      <div className="grid gap-2">
        <p className="font-cute font-bold text-ink">{t("language")}</p>
        <div className="flex flex-wrap gap-1.5">
          {locales.map((code) => (
            <Link
              key={code}
              href={`/${code}/so-tay`}
              aria-current={code === locale ? "page" : undefined}
              className={chip({ variant: "toggle", selected: code === locale })}
            >
              {t(`languages.${code}`)}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-2 border-t-2 border-dashed border-paper-edge pt-4">
        <StickerButton
          size="sm"
          className={cn(
            "w-fit",
            arming && "bg-destructive text-primary-foreground",
          )}
          onClick={() => {
            if (!arming) {
              setArming(true);
              return;
            }
            onErase();
            setArming(false);
            setErased(true);
          }}
        >
          <Trash2 className="size-4" aria-hidden />
          {arming ? t("eraseConfirm") : t("erase")}
        </StickerButton>
        <p role="status" className="text-xs text-ink/60">
          {erased ? t("erased") : t("eraseHint")}
        </p>
      </div>
    </Panel>
  );
}

/** Endings collected across playthroughs; locked ones keep a hint. */
export function EndingsPanel({
  unlocked,
  onClose,
}: {
  unlocked: readonly string[];
  onClose: () => void;
}) {
  const t = useTranslations("soTay.endings");
  return (
    <Panel
      title={t("title")}
      icon={<Trophy className="size-6" aria-hidden />}
      onClose={onClose}
    >
      <p className="text-sm text-ink/75">{t("intro")}</p>
      <p className={cn(HAND, "text-lg text-primary")}>
        {t("count", { n: unlocked.length, total: ENDINGS.length })}
      </p>
      <ol className="grid gap-3">
        {ENDINGS.map(({ id }, index) => {
          const open = unlocked.includes(id);
          return (
            <li
              key={id}
              className={cn(
                "grid gap-1 rounded-2xl border-2 p-3",
                open
                  ? "border-ink bg-paper"
                  : "border-dashed border-paper-edge bg-paper-card",
              )}
            >
              <p className="flex items-center gap-2 font-cute font-bold text-ink">
                <span className={cn(HAND, "text-ink/50")}>{index + 1}</span>
                {open ? (
                  t(`list.${id}.title`)
                ) : (
                  <>
                    <Lock className="size-4 text-ink/50" aria-hidden />
                    {t("locked")}
                  </>
                )}
              </p>
              <p className={cn("text-sm", open ? "text-ink/80" : HAND)}>
                {open ? t(`list.${id}.body`) : t(`list.${id}.hint`)}
              </p>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

/** Starting over erases chapter progress, so ask first. */
export function ConfirmNewGame({
  onConfirm,
  onClose,
}: {
  onConfirm: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("soTay.menu");
  return (
    <Panel
      title={t("confirmTitle")}
      icon={<RotateCcw className="size-6" aria-hidden />}
      onClose={onClose}
    >
      <p className="text-ink/80">{t("confirmBody")}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <StickerButton onClick={onClose} autoFocus>
          {t("confirmNo")}
        </StickerButton>
        <StickerButton tone="primary" onClick={onConfirm}>
          <Sparkles className="size-4" aria-hidden />
          {t("confirmYes")}
        </StickerButton>
      </div>
    </Panel>
  );
}

/** The pause menu over the world. */
export function PauseMenu({
  onResume,
  onSettings,
  onMenu,
}: {
  onResume: () => void;
  onSettings: () => void;
  onMenu: () => void;
}) {
  const t = useTranslations("soTay.menu");
  return (
    <Panel
      title={t("pause")}
      icon={<BookOpen className="size-6" aria-hidden />}
      onClose={onResume}
      className="max-w-xs justify-items-center text-center"
    >
      <nav className="grid w-full gap-3">
        <StickerButton
          tone="primary"
          className="justify-center"
          onClick={onResume}
          autoFocus
        >
          <Play className="size-4" aria-hidden />
          {t("resume")}
        </StickerButton>
        <StickerButton className="justify-center" onClick={onSettings}>
          <Settings className="size-4" aria-hidden />
          {t("settings")}
        </StickerButton>
        <StickerButton className="justify-center" onClick={onMenu}>
          <Home className="size-4" aria-hidden />
          {t("toMenu")}
        </StickerButton>
      </nav>
      <p className="text-xs text-ink/60">{t("saved")}</p>
    </Panel>
  );
}
