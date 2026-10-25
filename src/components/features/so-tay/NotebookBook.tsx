"use client";

import {
  ArrowUpRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Lock,
  NotebookPen,
  Search,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { JournalMarkdown } from "@/components/features/details/sections/JournalChrome";
import { stampSlam } from "@/components/ui/journal";
import { WILDLIFE_HOTLINE } from "@/data/ranger";
import {
  NOTEBOOK,
  type NotebookSpecies,
  PHOTO_TIERS,
} from "@/data/so-tay/notebook";
import { spriteUrl } from "@/data/so-tay/sprites";
import { REDUCED_MOTION_QUERY, useMediaQuery } from "@/hooks/use-media-query";
import { cloudinaryImageUrl } from "@/lib/cloudinary";
import { localize } from "@/lib/locale-text";
import { isMet, metCount, pageLines, photoState } from "@/lib/so-tay-notebook";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";
import type { ChapterProgress } from "@/types/so-tay";

import {
  AGED_PAPER,
  AGED_SHEET,
  HAND,
  LEATHER,
  NOTEBOOK_THEME,
  notebookHand,
  RED_LIST_COLOR,
  RED_LIST_SCALE,
  TAB_COLORS,
} from "./notebook-theme";

/**
 * ông's notebook as a field-guide Pokédex, laid out like the "Gặp Là Giữ"
 * notebook page: an index strip of numbered stamps, then one page per
 * species (taped photo and ID card on the left; ông's notes, "meet it",
 * threats and what to do on the right). A species not met again is a
 * faded page with only its shadow; meeting it fills the page in.
 */

export type NotebookAnimals = ReadonlyMap<string, Animal>;

const SPECIES_PAGES = NOTEBOOK.filter(({ species }) => species);
const RULES = ["far", "buy", "feed", "report", "safe"] as const;

/** Pages the book shows: every species, and the clue page once it has lines. */
export function visiblePages(progress: ChapterProgress) {
  return NOTEBOOK.filter(
    (page) => page.species || pageLines(page, progress).length > 0,
  );
}

const pad = (n: number) => String(n).padStart(3, "0");

const BUTTON =
  "inline-flex items-center gap-1 rounded-full border-[1.5px] border-(--nb-ink) px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--nb-silt) disabled:cursor-default disabled:opacity-45";
const BUTTON_PLAIN = cn(BUTTON, "bg-transparent hover:bg-(--nb-paper-2)");
const BUTTON_SOLID = cn(
  BUTTON,
  "bg-(--nb-ink) text-(--nb-paper) hover:border-(--nb-river) hover:bg-(--nb-river)",
);
const H3 = "font-cute text-xl leading-tight font-bold text-(--nb-ink)";
const TAPE =
  "before:absolute before:-top-2.5 before:left-1/2 before:h-[22px] before:w-[84px] before:-translate-x-1/2 before:-rotate-3 before:bg-(--nb-silt)/35 before:content-['']";

/** The overlay and the notebook's paper; everything inside uses its palette. */
function Shell({
  label,
  children,
  tabs,
}: {
  label: string;
  children: ReactNode;
  /** Bookmark tabs: along the top on phones, down the right edge from md. */
  tabs?: ReactNode;
}) {
  return (
    <div
      role="dialog"
      aria-modal
      aria-label={label}
      className={cn(
        "light absolute inset-0 z-30 flex items-center justify-center bg-ink/55 p-2 sm:p-4",
        notebookHand.variable,
      )}
    >
      {/* The leather cover, with its stitching. */}
      <div
        style={{ ...NOTEBOOK_THEME, ...LEATHER }}
        className={cn(
          // A fixed height, so short pages and long ones make the same book.
          "relative flex h-full max-h-[54rem] w-full max-w-5xl rounded-[24px] p-3 sm:p-5 sm:pl-8",
          tabs && "pt-12 sm:pt-12 md:pt-5 md:pr-[5.75rem]",
        )}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-[7px] rounded-[18px] border-2 border-dashed border-[#e8c99c]/35"
        />
        {/* The spine: a worn, rounded ridge down the left edge. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-4 left-2.5 hidden w-3.5 rounded-full bg-[linear-gradient(90deg,rgba(0,0,0,.4),rgba(255,214,175,.16)_45%,rgba(0,0,0,.35))] sm:block"
        />
        {tabs}
        {/* The pages, over the tabs' tucked-in ends. */}
        <div
          style={AGED_PAPER}
          className="relative z-10 flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl text-(--nb-ink)"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/** Title bar: eyebrow, the notebook's name and a status line on the right. */
function CoverBar({ aside, action }: { aside: ReactNode; action?: ReactNode }) {
  const t = useTranslations("soTay.notebook");
  return (
    <header className="flex shrink-0 flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b-2 border-dashed border-(--nb-rule) px-4 pt-3 pb-2.5 sm:px-6">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[.08em] text-(--nb-ink-soft) uppercase">
          {t("eyebrow")}
        </p>
        <h2 className="font-cute text-2xl leading-none font-extrabold sm:text-3xl">
          {t.rich("titleRich", {
            accent: (chunks) => (
              <span className="text-(--nb-silt)">{chunks}</span>
            ),
          })}
        </h2>
      </div>
      <div className="flex items-center gap-3">
        <span className={cn(HAND, "text-lg text-(--nb-ink-soft)")}>
          {aside}
        </span>
        {action}
      </div>
    </header>
  );
}

/** The species photo, or its shadow on a faded page. */
function SpeciesImage({
  animal,
  width,
  locked,
}: {
  animal: Animal | undefined;
  width: number;
  locked: boolean;
}) {
  const locale = useLocale();
  if (!animal?.heroImage) return null;
  return (
    <img
      src={cloudinaryImageUrl(animal.heroImage, width)}
      alt={locked ? "" : localize(animal, "name", locale)}
      className={cn(
        "size-full object-cover",
        // Smudged ink: the photo is there, but blurred and washed out.
        locked && "opacity-45 blur-[5px] grayscale sepia-[.35]",
      )}
    />
  );
}

/**
 * The index as coloured sticky bookmarks poking out of the pages: a number
 * and a small round photo each (faded for species not met again). The
 * open page's tab sticks out furthest.
 */
function BookmarkTabs({
  pages,
  index,
  animals,
  progress,
  fresh,
  onPick,
}: {
  pages: readonly NotebookSpecies[];
  index: number;
  animals: NotebookAnimals;
  progress: ChapterProgress;
  fresh?: string;
  onPick: (index: number) => void;
}) {
  const t = useTranslations("soTay.notebook");
  const locale = useLocale();
  const tabsRef = useRef<HTMLElement>(null);
  // Keep the open page's tab in view when the tabs scroll (on phones).
  useEffect(() => {
    const tabs = tabsRef.current;
    const tab = tabs?.children[index] as HTMLElement | undefined;
    if (!tabs || !tab || tabs.scrollWidth <= tabs.clientWidth) return;
    const left = tab.offsetLeft - tabs.offsetLeft;
    if (
      left < tabs.scrollLeft ||
      left + tab.offsetWidth > tabs.scrollLeft + tabs.clientWidth
    ) {
      tabs.scrollTo({ left: left - 12 });
    }
  }, [index]);
  return (
    <nav
      ref={tabsRef}
      aria-label={t("index")}
      className="absolute inset-x-6 top-2 z-0 flex h-12 items-start gap-1.5 overflow-x-auto md:inset-x-auto md:top-16 md:right-1.5 md:bottom-16 md:h-auto md:w-[6.25rem] md:flex-col md:gap-2.5 md:overflow-visible"
    >
      {pages.map((page, i) => {
        const animal = animals.get(page.id);
        const met = isMet(page, progress);
        const active = i === index;
        const name = page.species
          ? animal
            ? localize(animal, "name", locale)
            : t("unknown")
          : t("clues");
        return (
          <button
            key={page.id}
            type="button"
            aria-current={active}
            aria-label={t("tab", { n: pad(i + 1), name })}
            title={name}
            onClick={() => onPick(i)}
            className={cn(
              "relative flex shrink-0 items-center gap-1.5 rounded-t-lg px-2 pt-1.5 pb-4 shadow-[0_2px_4px_rgba(20,10,5,.35)] transition-transform focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-[#f6e3b8] md:rounded-t-none md:rounded-r-lg md:py-2 md:pr-2.5 md:pl-7",
              TAB_COLORS[i % TAB_COLORS.length],
              active
                ? "translate-y-0 shadow-[0_3px_8px_rgba(20,10,5,.5)] md:translate-x-1"
                : "translate-y-1.5 hover:translate-y-0.5 md:translate-y-0 md:-translate-x-1.5 md:hover:-translate-x-0.5",
              !met && page.species && "opacity-80 saturate-[.35]",
            )}
          >
            <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#fff6e0]/85 bg-(--nb-plate)">
              {page.species ? (
                <SpeciesImage animal={animal} width={96} locked={!met} />
              ) : (
                <Search className="size-3.5 text-(--nb-ink-soft)" aria-hidden />
              )}
            </span>
            <span
              className={cn(
                HAND,
                "text-base leading-none text-[#fffaf0] [text-shadow:0_1px_1px_rgba(40,20,5,.45)]",
              )}
            >
              {pad(i + 1)}
            </span>
            {fresh === page.id ? (
              <span
                aria-hidden
                className="absolute -top-1 -right-1 size-3 rounded-full border-2 border-[#fff6e0] bg-(--nb-crest)"
              />
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}

/** "Ghi chép của ngoại": the notebook's own lines, in handwriting. */
function NotesCard({
  page,
  progress,
  writing,
}: {
  page: NotebookSpecies;
  progress: ChapterProgress;
  writing?: { line: string; text: ReactNode };
}) {
  const t = useTranslations("soTay");
  const lines = pageLines(page, progress, writing?.line);
  const writingRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    writingRef.current?.scrollIntoView({ block: "nearest" });
  }, [writing?.line]);
  if (!lines.length && !page.species) return null;
  return (
    <section
      className={cn(
        "relative rounded-[3px] bg-(--nb-plate) px-4 pt-5 pb-4 shadow-[0_6px_16px_rgba(30,40,20,.12)]",
        TAPE,
      )}
    >
      <h3 className={cn(H3, "mb-1 flex items-center gap-2")}>
        <NotebookPen className="size-5 text-(--nb-river)" aria-hidden />
        {t("notebook.notes")}
      </h3>
      {lines.length ? (
        <ul className={cn(HAND, "grid gap-1 text-xl leading-snug")}>
          {lines.map(({ line, writing: now }) => (
            <li
              key={line}
              ref={now ? writingRef : undefined}
              className={cn(
                "text-(--nb-river)",
                now && "rounded bg-(--nb-silt)/10 px-1",
              )}
            >
              {now && writing ? (
                <>
                  {writing.text}
                  <span
                    aria-hidden
                    className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-(--nb-river) align-middle"
                  />
                </>
              ) : (
                t(`c1.${line}`)
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className={cn(HAND, "text-lg text-(--nb-ink-soft)")}>
          {t("notebook.noNotes")}
        </p>
      )}
    </section>
  );
}

function RedListScale({ status }: { status?: Animal["redListStatus"] }) {
  const t = useTranslations("soTay.notebook");
  const label = useTranslations("landing.species.status");
  return (
    <div className="grid gap-2 border-t-[1.5px] border-(--nb-ink) p-3">
      <div className="grid grid-cols-7 gap-[3px]" aria-hidden>
        {RED_LIST_SCALE.map((code) => (
          <span
            key={code}
            className={cn(
              "rounded-[3px] py-[5px] text-center text-[.72rem] font-bold",
              code === status
                ? cn(
                    "scale-110 text-white shadow-[0_2px_6px_rgba(0,0,0,.2)]",
                    RED_LIST_COLOR[code],
                  )
                : "bg-(--nb-paper-2) text-(--nb-ink-soft)",
            )}
          >
            {code}
          </span>
        ))}
      </div>
      {status ? (
        <small className="text-[.85rem] text-(--nb-ink-soft)">
          {t.rich("redList", {
            status: label(status),
            code: status,
            b: (chunks) => <b className="text-(--nb-ink)">{chunks}</b>,
          })}
        </small>
      ) : null}
    </div>
  );
}

function IdCard({
  animal,
  locked,
}: {
  animal: Animal | undefined;
  locked: boolean;
}) {
  const t = useTranslations("soTay.notebook");
  const locale = useLocale();
  const number = new Intl.NumberFormat(locale);
  const unknown = t("unknown");
  const rows: [string, ReactNode][] = [];
  if (locked || !animal) {
    for (const key of ["scientific", "length", "diet", "habitat"] as const) {
      rows.push([t(key), unknown]);
    }
  } else {
    rows.push([t("scientific"), <i key="sci">{animal.scientificName}</i>]);
    const identification = animal.identification ?? [];
    if (identification.length) {
      for (const row of identification) {
        rows.push([
          localize(row, "label", locale),
          localize(row, "value", locale),
        ]);
      }
    } else {
      const { profile } = animal;
      if (profile?.lengthCm) {
        rows.push([
          t("length"),
          t("lengthValue", { value: number.format(profile.lengthCm) }),
        ]);
      }
      if (profile?.weightKg) {
        rows.push([
          t("weight"),
          t("weightValue", { value: number.format(profile.weightKg) }),
        ]);
      }
    }
    const diet = animal.profile ? localize(animal.profile, "diet", locale) : "";
    if (diet) rows.push([t("diet"), diet]);
  }

  return (
    <div className="overflow-hidden rounded-md border-[1.5px] border-(--nb-ink)">
      <h3 className="bg-(--nb-ink) px-3 py-1.5 font-sans text-[.8rem] font-semibold tracking-[.1em] text-(--nb-paper) uppercase">
        {t("idCard")}
      </h3>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)]">
        {rows.map(([label, value], index) => (
          <div key={`${label}-${index}`} className="contents">
            <dt
              className={cn(
                "px-3 py-2 text-[.88rem] font-semibold text-(--nb-ink-soft)",
                index > 0 && "border-t border-dashed border-(--nb-rule)",
              )}
            >
              {label}
            </dt>
            <dd
              className={cn(
                "px-3 py-2 text-[.95rem]",
                index > 0 && "border-t border-dashed border-(--nb-rule)",
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <RedListScale
        status={locked || !animal ? undefined : animal.redListStatus}
      />
    </div>
  );
}

function PhotoSlots({
  page,
  animal,
  progress,
}: {
  page: NotebookSpecies;
  animal: Animal | undefined;
  progress: ChapterProgress;
}) {
  const t = useTranslations("soTay.notebook");
  return (
    <section className="grid gap-2">
      <h3 className={H3}>{t("photos")}</h3>
      <div className="grid grid-cols-3 gap-3">
        {PHOTO_TIERS.map((tier) => {
          const state = photoState(page, tier, progress);
          const taken = state === "taken";
          const art = page.art?.[tier];
          return (
            <figure key={tier} className="grid content-start gap-1">
              <div
                className={cn(
                  "relative grid aspect-square place-items-center overflow-hidden rounded-[3px]",
                  taken
                    ? "rotate-1 bg-(--nb-plate) p-1.5 shadow-[0_6px_16px_rgba(30,40,20,.14)]"
                    : "border-2 border-dashed border-(--nb-rule) bg-(--nb-sheet)",
                  (state === "later" || state === "lost") && "opacity-55",
                )}
              >
                {taken ? (
                  <>
                    {art ? (
                      <img
                        src={spriteUrl(art)}
                        alt=""
                        className="size-full object-contain"
                      />
                    ) : (
                      <SpeciesImage
                        animal={animal}
                        width={240}
                        locked={false}
                      />
                    )}
                    <span
                      className={cn(
                        HAND,
                        "absolute top-1 right-1 rotate-6 rounded-[3px] bg-(--nb-good) px-1.5 text-sm text-white",
                      )}
                    >
                      {t("taken")}
                    </span>
                  </>
                ) : state === "later" || state === "lost" ? (
                  <Lock className="size-5 text-(--nb-rule)" aria-hidden />
                ) : (
                  <Camera className="size-6 text-(--nb-rule)" aria-hidden />
                )}
              </div>
              <figcaption className="text-[.75rem] leading-tight">
                <b className="block">{t(`tiers.${tier}`)}</b>
                <span
                  className={cn(HAND, "text-[.95rem] text-(--nb-ink-soft)")}
                >
                  {t(`hints.${page.id}.${tier}`)}
                </span>
                {state === "later" || state === "lost" ? (
                  <span
                    className={cn(HAND, "block text-[.9rem] text-(--nb-crest)")}
                  >
                    {t(state === "later" ? "photoLater" : "photoLost")}
                  </span>
                ) : null}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}

/** "Nếu gặp ngoài đời": the five rules, and the hotline. */
function ActBox() {
  const t = useTranslations("soTay.notebook");
  return (
    <section className="rounded-lg bg-(--nb-river-soft) px-5 py-4">
      <h3 className={cn(H3, "text-(--nb-river)")}>{t("act")}</h3>
      <ul className="mt-2 grid gap-2.5">
        {RULES.map((rule) => (
          <li
            key={rule}
            className="grid grid-cols-[22px_minmax(0,1fr)] items-start gap-2.5 before:mt-1 before:size-[18px] before:rounded before:border-2 before:border-(--nb-river) before:bg-[linear-gradient(135deg,transparent_45%,var(--nb-river)_45%,var(--nb-river)_60%,transparent_60%)] before:content-['']"
          >
            <span>{t(`rules.${rule}`)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[.9rem] text-(--nb-ink-soft)">
        {t.rich("hotline", {
          hotline: WILDLIFE_HOTLINE,
          b: (chunks) => (
            <b className="text-[1.05rem] text-(--nb-river)">{chunks}</b>
          ),
        })}
      </p>
    </section>
  );
}

/** What a faded page still says: what to look for out in the fields. */
function LockedNote({ page }: { page: NotebookSpecies }) {
  const t = useTranslations("soTay.notebook");
  return (
    <section className="rounded-lg border-2 border-dashed border-(--nb-rule) p-4">
      <h3 className={H3}>{t("locked.title")}</h3>
      <p className="mt-1">{t("locked.body")}</p>
      <p className="mt-3 font-semibold text-(--nb-ink-soft)">
        {t("locked.look")}
      </p>
      <dl className="mt-1 grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1">
        {PHOTO_TIERS.map((tier) => (
          <div key={tier} className="contents">
            <dt className="text-sm font-semibold text-(--nb-ink-soft)">
              {t(`tiers.${tier}`)}
            </dt>
            <dd className={cn(HAND, "text-lg")}>
              {t(`hints.${page.id}.${tier}`)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/**
 * One species page. Met: everything. Not met: the shadow, "???" and what
 * to look for. `fresh` slams the "recorded" stamp on a new discovery.
 */
function SpeciesSheet({
  page,
  animal,
  progress,
  number,
  writing,
  fresh = false,
}: {
  page: NotebookSpecies;
  animal: Animal | undefined;
  progress: ChapterProgress;
  number: string;
  writing?: { line: string; text: ReactNode };
  fresh?: boolean;
}) {
  const t = useTranslations("soTay.notebook");
  const locale = useLocale();
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const locked = !isMet(page, progress);
  if (!animal) {
    return (
      <p className={cn(HAND, "p-6 text-lg text-(--nb-ink-soft)")}>
        {t("missing")}
      </p>
    );
  }
  const site = animal.mekongDistribution?.[0];
  const fact = animal.facts[0];
  const threats = animal.threatCards ?? [];
  const caption = locked
    ? t("locked.caption")
    : fact
      ? localize(fact, "title", locale).replace(/\*\*/g, "")
      : localize(animal, "tagline", locale);

  return (
    <article style={AGED_SHEET} className="min-h-full rounded-lg p-4 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-(--nb-ink) pb-3.5">
        <div className="min-w-0">
          <h2
            className={cn(
              "font-cute text-3xl leading-none font-extrabold sm:text-[2.1rem]",
              locked && "text-(--nb-ink-soft)",
            )}
          >
            {localize(animal, "name", locale)}
          </h2>
          <p className="text-(--nb-ink-soft) italic">
            {locked ? t("unknown") : animal.scientificName}
          </p>
          {!locked && site ? (
            <p className={cn(HAND, "text-lg text-(--nb-river)")}>
              {t("sites", { site: localize(site, "site", locale) })}
            </p>
          ) : null}
        </div>
        <span
          className={cn(HAND, "text-xl whitespace-nowrap text-(--nb-ink-soft)")}
        >
          {number}
        </span>
      </div>

      <div className="mt-6 grid gap-[clamp(20px,4vw,44px)] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="grid content-start gap-5">
          <figure
            className={cn(
              "relative m-0 -rotate-1 rounded-[3px] bg-(--nb-plate) p-2.5 pb-2 shadow-[0_6px_16px_rgba(30,40,20,.14)]",
              TAPE,
            )}
          >
            <div className="aspect-5/4 overflow-hidden rounded-[2px] bg-(--nb-paper-2)">
              <SpeciesImage animal={animal} width={640} locked={locked} />
            </div>
            <figcaption
              className={cn(
                HAND,
                "px-1 pt-1.5 text-lg leading-snug text-[#3f4a3a]",
              )}
            >
              {caption}
            </figcaption>
            <AnimatePresence>
              {fresh ? (
                <motion.span
                  {...(reducedMotion ? {} : stampSlam(-8))}
                  className="absolute -top-3 -right-3 rounded-lg border-4 border-double border-(--nb-crest) bg-(--nb-sheet)/85 px-3 py-1 font-cute text-lg font-extrabold tracking-wide text-(--nb-crest) uppercase"
                >
                  {t("discovery.stamp")}
                </motion.span>
              ) : locked ? (
                <span className="absolute top-3 right-3 rotate-12 rounded-full border-2 border-double border-(--nb-crest)/70 bg-(--nb-sheet)/80 px-2.5 py-1 font-cute text-sm font-bold text-(--nb-crest)/80">
                  {t("fading")}
                </span>
              ) : null}
            </AnimatePresence>
          </figure>
          <IdCard animal={animal} locked={locked} />
        </div>

        <div className="grid min-w-0 content-start gap-[22px]">
          <NotesCard page={page} progress={progress} writing={writing} />
          {locked ? (
            <LockedNote page={page} />
          ) : (
            <>
              <section className="border-l-[3px] border-(--nb-rule) pl-4">
                <h3 className={cn(H3, "mb-1.5")}>{t("meet")}</h3>
                <JournalMarkdown
                  text={localize(animal, "description", locale)}
                  className="space-y-2"
                  paragraphClassName="max-w-[65ch]"
                />
              </section>
              {threats.length ? (
                <section className="border-l-[3px] border-(--nb-rule) pl-4">
                  <h3 className={cn(H3, "mb-1.5")}>{t("why")}</h3>
                  <ul className="grid gap-1.5">
                    {threats.map((card, index) => (
                      <li
                        key={`${card.kind}-${index}`}
                        className="text-(--nb-ink-soft)"
                      >
                        {localize(card, "description", locale) ? (
                          t.rich("threat", {
                            title: localize(card, "title", locale),
                            description: localize(card, "description", locale),
                            b: (chunks) => (
                              <b className="text-(--nb-ink)">{chunks}</b>
                            ),
                          })
                        ) : (
                          <b className="text-(--nb-ink)">
                            {localize(card, "title", locale)}
                          </b>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              <ActBox />
              <PhotoSlots page={page} animal={animal} progress={progress} />
              {writing ? null : (
                <Link
                  href={`/${locale}/animal/${page.id}`}
                  className="inline-flex w-fit items-center gap-1 font-semibold text-(--nb-river) hover:underline"
                >
                  {t("readMore")}
                  <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}

/** The clue page: Út's own finds, no species. */
function ClueSheet({
  page,
  progress,
  number,
  writing,
}: {
  page: NotebookSpecies;
  progress: ChapterProgress;
  number: string;
  writing?: { line: string; text: ReactNode };
}) {
  const t = useTranslations("soTay.notebook");
  return (
    <article
      style={AGED_SHEET}
      className="grid min-h-full content-start gap-5 rounded-lg p-4 sm:p-8"
    >
      <div className="flex items-start justify-between gap-3 border-b-2 border-(--nb-ink) pb-3.5">
        <h2 className="flex items-center gap-2 font-cute text-3xl font-extrabold">
          <Search className="size-7" aria-hidden />
          {t("clues")}
        </h2>
        <span className={cn(HAND, "text-xl text-(--nb-ink-soft)")}>
          {number}
        </span>
      </div>
      <p className={cn(HAND, "text-lg text-(--nb-ink-soft)")}>
        {t("cluesNote")}
      </p>
      <NotesCard page={page} progress={progress} writing={writing} />
    </article>
  );
}

function Sheet(props: {
  page: NotebookSpecies;
  animals: NotebookAnimals;
  progress: ChapterProgress;
  number: string;
  writing?: { line: string; text: ReactNode };
  fresh?: boolean;
}) {
  return props.page.species ? (
    <SpeciesSheet {...props} animal={props.animals.get(props.page.id)} />
  ) : (
    <ClueSheet {...props} />
  );
}

/** The page to open on: a fresh discovery, else the last species met. */
function startIndex(
  pages: readonly NotebookSpecies[],
  progress: ChapterProgress,
  startAt?: string,
) {
  const asked = startAt ? pages.findIndex(({ id }) => id === startAt) : -1;
  if (asked >= 0) return asked;
  const lastMet = pages.findLastIndex((page) => isMet(page, progress));
  return Math.max(0, lastMet);
}

/**
 * The notebook the player opens from the HUD, or that opens by itself on
 * a new discovery (`discovery`: that page, with its stamp). Escape closes;
 * the arrow keys turn pages.
 */
export function NotebookBook({
  progress,
  animals,
  onClose,
  discovery,
}: {
  progress: ChapterProgress;
  animals: NotebookAnimals;
  onClose: () => void;
  discovery?: string;
}) {
  const t = useTranslations("soTay.notebook");
  const locale = useLocale();
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const pages = visiblePages(progress);
  const [index, setIndex] = useState(() =>
    startIndex(pages, progress, discovery),
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  const turn = (by: number) =>
    setIndex((current) =>
      Math.min(pages.length - 1, Math.max(0, current + by)),
    );

  // Focus the page, not the close button: a Space still held or pressed
  // twice after the last dialogue line must not close a fresh discovery.
  useEffect(() => {
    scrollRef.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [index]);

  // On the window: a clicked stamp or button may lose focus to the body.
  const keysRef = useRef({ onClose, turn });
  useEffect(() => {
    keysRef.current = { onClose, turn };
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const onButton = (event.target as HTMLElement | null)?.closest(
        "button, a",
      );
      // Players read the story on with Space and often press it once more:
      // in the notebook it must not page the discovery out of view.
      if (event.key === " " && !onButton) event.preventDefault();
      else if (event.key === "Escape") keysRef.current.onClose();
      else if (event.key === "ArrowRight") keysRef.current.turn(1);
      else if (event.key === "ArrowLeft") keysRef.current.turn(-1);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const page = pages[index];
  const nameOf = (item: NotebookSpecies) => {
    const animal = animals.get(item.id);
    return item.species
      ? animal
        ? localize(animal, "name", locale)
        : t("unknown")
      : t("clues");
  };
  const prev = pages[index - 1];
  const next = pages[index + 1];

  return (
    <Shell
      label={t("title")}
      tabs={
        <BookmarkTabs
          pages={pages}
          index={index}
          animals={animals}
          progress={progress}
          fresh={discovery}
          onPick={setIndex}
        />
      }
    >
      <CoverBar
        aside={
          discovery && discovery === page?.id ? (
            <span className="font-cute text-xl font-extrabold text-(--nb-crest)">
              {t("discovery.title")}
            </span>
          ) : (
            t("progress", {
              met: metCount(progress),
              total: SPECIES_PAGES.length,
            })
          )
        }
        action={
          <button type="button" onClick={onClose} className={BUTTON_PLAIN}>
            <X className="size-4" aria-hidden />
            {t("close")}
          </button>
        }
      />

      <div
        ref={scrollRef}
        tabIndex={-1}
        className="min-h-0 flex-1 overflow-y-auto px-3 outline-none sm:px-6"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page?.id}
            initial={reducedMotion ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, x: -16 }}
            transition={{ duration: 0.18 }}
            // The sheet fills the book even when the page is short.
            className="min-h-full"
          >
            {page ? (
              <Sheet
                page={page}
                animals={animals}
                progress={progress}
                number={t("pageOf", {
                  n: pad(index + 1),
                  total: pad(pages.length),
                })}
                fresh={discovery === page.id}
              />
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
      <nav
        aria-label={t("keys")}
        className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6"
      >
        <button
          type="button"
          disabled={!prev}
          onClick={() => turn(-1)}
          className={cn(BUTTON_PLAIN, "max-w-[45%]")}
        >
          <ChevronLeft className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{prev ? nameOf(prev) : t("prev")}</span>
        </button>
        <span className={cn(HAND, "hidden text-(--nb-ink-soft) sm:block")}>
          {t("keys")}
        </span>
        <button
          type="button"
          disabled={!next}
          onClick={() => turn(1)}
          className={cn(BUTTON_SOLID, "max-w-[45%]")}
        >
          <span className="truncate">{next ? nameOf(next) : t("next")}</span>
          <ChevronRight className="size-4 shrink-0" aria-hidden />
        </button>
      </nav>
    </Shell>
  );
}

/**
 * A notebook line of the story, written onto its page while it types out.
 * `next` is the dialogue's own "next" button.
 */
export function NotebookWriting({
  line,
  text,
  next,
  progress,
  animals,
}: {
  line: string;
  text: ReactNode;
  next: ReactNode;
  progress: ChapterProgress;
  animals: NotebookAnimals;
}) {
  const t = useTranslations("soTay");
  const page = NOTEBOOK.find(({ entries }) =>
    entries.some((entry) => entry.line === line),
  );
  if (!page) return null;
  const pages = visiblePages(progress);
  const at = pages.indexOf(page);
  return (
    <Shell label={t("notebook.writing")}>
      <CoverBar
        aside={
          <span className="inline-flex items-center gap-1.5">
            <NotebookPen className="size-4" aria-hidden />
            {t("notebook.writing")}
          </span>
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-3 sm:px-6">
        <Sheet
          page={page}
          animals={animals}
          progress={progress}
          number={t("notebook.pageOf", {
            n: pad((at < 0 ? pages.length : at) + 1),
            total: pad(Math.max(pages.length, at + 1)),
          })}
          writing={{ line, text }}
        />
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <span className={cn(HAND, "hidden text-(--nb-ink-soft) sm:block")}>
          {t("ui.hint")}
        </span>
        <span className="ml-auto">{next}</span>
      </div>
    </Shell>
  );
}
