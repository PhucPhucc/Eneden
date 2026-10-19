"use client";

import { PlayIcon, PointerIcon, RotateCcwIcon, StarIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { type ReactNode, useId } from "react";

import { BUS_TRIP_ROAD } from "@/data/bus-trip";
import type { RoadState } from "@/lib/bus-trip";
import { cn } from "@/lib/utils";

import { TitleBanner, TripLeaf, TripSprig } from "./trip-art";

const config = BUS_TRIP_ROAD;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Dotted cream paper, as on the trip's ground. */
const PAPER =
  "bg-trip-card bg-[radial-gradient(rgb(73_48_31/0.06)_1px,transparent_1.3px)] bg-size-[14px_14px]";

const PRIMARY =
  "relative inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2 overflow-hidden rounded-[18px] bg-trip-green px-6 text-base font-bold text-trip-cream shadow-[0_12px_24px_-12px_rgb(32_92_56/0.75)] transition-[background-color,scale,box-shadow] duration-200 ease-out hover:bg-trip-forest focus-visible:ring-4 focus-visible:ring-trip-green/40 focus-visible:ring-offset-2 focus-visible:ring-offset-trip-card focus-visible:outline-none active:scale-[0.97] active:shadow-[0_6px_14px_-10px_rgb(32_92_56/0.75)]";

const SECONDARY =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[18px] border-2 border-trip-earth/70 bg-trip-card px-6 text-base font-semibold text-trip-earth transition-[background-color,scale] duration-200 ease-out hover:bg-trip-ticket-light focus-visible:ring-4 focus-visible:ring-trip-green/40 focus-visible:outline-none active:scale-[0.97]";

/** Dims and softly blurs the road under a centred paper card. */
function RoadOverlay({
  labelledBy,
  children,
}: {
  labelledBy: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className="absolute inset-0 z-20 grid overflow-y-auto overscroll-contain bg-[rgb(28_38_30/0.45)] p-2.5 backdrop-blur-[3px] sm:p-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        role="dialog"
        aria-labelledby={labelledBy}
        className={cn(
          "relative m-auto w-full max-w-[25rem] rounded-[24px] border border-trip-earth/20 px-3.5 pt-4 pb-3.5 text-trip-earth shadow-trip-lift sm:px-5",
          PAPER,
        )}
        initial={reduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
      >
        <TripSprig className="pointer-events-none absolute -bottom-2 -left-2 h-9 w-11 rotate-[200deg] opacity-80" />
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * A leaf-lined basket with a tick. Kept generic on purpose: the same card
 * serves fish-eaters and fruit-eaters, and the menu line names the food.
 */
function FoodRuleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-10 shrink-0">
      <circle
        cx="24"
        cy="24"
        r="22"
        fill="#e3f2df"
        stroke="#347b49"
        strokeWidth="1.5"
      />
      <path d="M14 22c-2-6 2-11 8-11-1 5-4 9-8 11Z" fill="#347b49" />
      <path d="M22 21c1-6 6-9 12-7-2 5-7 8-12 7Z" fill="#5a9a4f" />
      <path
        d="M11 22h26l-3 11.5c-.4 1.5-1.7 2.5-3.2 2.5H17.2c-1.5 0-2.8-1-3.2-2.5L11 22Z"
        fill="#d9a66a"
        stroke="#49301f"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M13 27h22M14.5 31.5h19" stroke="#a8743f" strokeWidth="1.2" />
      <circle
        cx="35"
        cy="14"
        r="6"
        fill="#278347"
        stroke="#fffcf5"
        strokeWidth="1.5"
      />
      <path
        d="M32.3 14.2l1.9 1.9 3.6-3.8"
        fill="none"
        stroke="#fffcf5"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A bottle and a can, crossed out. */
function TrashRuleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-10 shrink-0">
      <circle
        cx="24"
        cy="24"
        r="22"
        fill="#fbe6e2"
        stroke="#c73632"
        strokeWidth="1.5"
      />
      <rect
        x="15"
        y="18"
        width="8"
        height="15"
        rx="2.5"
        fill="#b9c6c9"
        stroke="#3d4b4f"
        strokeWidth="1.3"
      />
      <rect
        x="17"
        y="13.5"
        width="4"
        height="5"
        rx="1"
        fill="#b9c6c9"
        stroke="#3d4b4f"
        strokeWidth="1.3"
      />
      <path
        d="M26 22h8l-.6 11h-6.8L26 22Z"
        fill="#e9b949"
        stroke="#49301f"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M27 26.5l3 1 3-1" stroke="#49301f" strokeWidth="1" fill="none" />
      <circle
        cx="24"
        cy="24"
        r="16"
        fill="none"
        stroke="#c73632"
        strokeWidth="3"
      />
      <path
        d="M12.7 12.7l22.6 22.6"
        stroke="#c73632"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A rock on the road. */
function ObstacleRuleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-10 shrink-0">
      <circle
        cx="24"
        cy="24"
        r="22"
        fill="#f6e6c4"
        stroke="#806a53"
        strokeWidth="1.5"
      />
      <ellipse cx="25" cy="34" rx="14" ry="3" fill="#49301f" opacity="0.18" />
      <path
        d="M11 33l3-10 7-6 9 1 6 6 2 9H11Z"
        fill="#a39a8c"
        stroke="#49301f"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M17 22l4-3 5 .5"
        stroke="#d6cec1"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M24 33l2-7 5-2"
        stroke="#7a7064"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse
        cx="36.5"
        cy="33"
        rx="3"
        ry="2"
        fill="#bdb3a5"
        stroke="#49301f"
        strokeWidth="1.1"
      />
    </svg>
  );
}

function RuleRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3 px-3 py-2">
      {icon}
      <div className="min-w-0 text-[0.875rem] leading-snug">{children}</div>
    </li>
  );
}

/** Before the drive: what to collect, what to dodge and how to steer. */
export function RoadIntro({
  name,
  foods,
  onStart,
}: {
  name: string;
  foods: string;
  onStart: () => void;
}) {
  const t = useTranslations("busTrip.road");
  const titleId = useId();
  const good = (chunks: ReactNode) => (
    <strong className="font-extrabold whitespace-nowrap text-trip-good">
      {chunks}
    </strong>
  );
  const bad = (chunks: ReactNode) => (
    <strong className="font-extrabold whitespace-nowrap text-trip-bad">
      {chunks}
    </strong>
  );
  return (
    <RoadOverlay labelledBy={titleId}>
      <div className="flex justify-center">
        <TitleBanner
          as="h2"
          id={titleId}
          className="text-center text-[clamp(1.3rem,5.6vw,1.65rem)] leading-[1.1]"
        >
          {t("introTitle", { name })}
        </TitleBanner>
      </div>
      <p className="mt-3 text-[0.9rem] leading-normal text-pretty text-trip-earth/90">
        {t("intro", { name, seconds: config.durationSeconds })}
      </p>
      <ul className="mt-3 divide-y divide-trip-earth/10 rounded-2xl bg-trip-cream ring-1 ring-trip-earth/12">
        <RuleRow icon={<FoodRuleIcon />}>
          <p>{t.rich("ruleFood", { points: config.points.food, pts: good })}</p>
          <p className="mt-0.5 text-[0.85rem] text-trip-muted">
            {t("menu", { foods })}
          </p>
        </RuleRow>
        <RuleRow icon={<TrashRuleIcon />}>
          <p>
            {t.rich("ruleBad", {
              points: config.points["wrong-food"],
              pts: bad,
            })}
          </p>
        </RuleRow>
        <RuleRow icon={<ObstacleRuleIcon />}>
          <p>
            {t.rich("ruleObstacle", {
              points: config.points.obstacle,
              pts: bad,
            })}
          </p>
        </RuleRow>
      </ul>
      <p className="mt-2.5 flex items-start gap-2.5 px-1 text-[0.82rem] leading-snug text-trip-muted">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-trip-sand ring-1 ring-trip-earth/10">
          <PointerIcon aria-hidden className="size-4 text-trip-earth" />
        </span>
        <span className="pt-1">{t("controls")}</span>
      </p>
      <button type="button" onClick={onStart} className={cn(PRIMARY, "mt-3")}>
        <TripLeaf
          tone="sun"
          className="absolute -bottom-1.5 -left-1 size-7 rotate-12 opacity-50"
        />
        <PlayIcon aria-hidden className="size-4.5 fill-current" />
        {t("start")}
        <TripLeaf className="absolute -top-2 -right-1 size-8 rotate-[200deg] opacity-40" />
      </button>
    </RoadOverlay>
  );
}

/** The menu on a signboard while the bus pulls away. */
export function RoadBanner({ name, foods }: { name: string; foods: string }) {
  const t = useTranslations("busTrip.road");
  const reduced = useReducedMotion();
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[22%] z-10 flex justify-center px-4">
      <motion.div
        className={cn(
          "max-w-[22rem] rounded-[20px] border border-trip-earth/20 px-5 py-3 text-center text-trip-earth shadow-trip-lift",
          PAPER,
        )}
        initial={reduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_OUT }}
      >
        <p className="text-xs font-semibold text-trip-green">{t("title")}</p>
        <p className="font-trip-display text-2xl leading-tight font-extrabold">
          {name}
        </p>
        <p className="mt-1 text-sm text-trip-muted">{t("menu", { foods })}</p>
      </motion.div>
    </div>
  );
}

export function RoadPaused({ onResume }: { onResume: () => void }) {
  const tGame = useTranslations("game.adventure");
  const titleId = useId();
  return (
    <RoadOverlay labelledBy={titleId}>
      <h2
        id={titleId}
        className="text-center font-trip-display text-[1.75rem] font-extrabold"
      >
        {tGame("paused")}
      </h2>
      <button type="button" onClick={onResume} className={cn(PRIMARY, "mt-4")}>
        <PlayIcon aria-hidden className="size-4.5 fill-current" />
        {tGame("resume")}
      </button>
    </RoadOverlay>
  );
}

/** The drive is over: the score, what was picked up, and where next. */
export function RoadEnd({
  result,
  onContinue,
  onReplay,
}: {
  result: RoadState;
  onContinue: () => void;
  onReplay: () => void;
}) {
  const t = useTranslations("busTrip.road");
  const titleId = useId();
  const bad = result.tally["wrong-food"] + result.tally.trash;
  return (
    <RoadOverlay labelledBy={titleId}>
      <div className="flex justify-center">
        <TitleBanner
          as="h2"
          id={titleId}
          className="text-center text-[clamp(1.5rem,6.6vw,1.85rem)] leading-[1.1]"
        >
          {t("endTitle")}
        </TitleBanner>
      </div>
      <p className="mt-5 flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-trip-ticket px-5 py-2 font-trip-display text-[1.75rem] leading-none font-extrabold text-trip-earth tabular-nums shadow-trip-soft ring-1 ring-trip-earth/15">
          <StarIcon
            aria-hidden
            className="size-6 fill-trip-sun text-trip-amber"
            strokeWidth={2}
          />
          {t("score", { score: result.score })}
        </span>
      </p>
      <p className="mt-4 text-center text-[0.95rem] leading-relaxed text-pretty text-trip-earth/90">
        {t("endSummary", {
          score: result.score,
          food: result.tally.food,
          bad,
          hits: result.tally.obstacle,
        })}
      </p>
      <div className="mt-5 grid gap-2.5">
        <button type="button" onClick={onContinue} className={PRIMARY}>
          {t("continue")}
        </button>
        <button type="button" onClick={onReplay} className={SECONDARY}>
          <RotateCcwIcon aria-hidden className="size-4" />
          {t("replay")}
        </button>
      </div>
    </RoadOverlay>
  );
}
