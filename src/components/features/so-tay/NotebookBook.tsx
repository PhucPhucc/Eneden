"use client";

import {
  ArrowUpRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  NotebookPen,
  Search,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";

import {
  Eyebrow,
  INK_SHADOW,
  RubberStamp,
  StickerButton,
  StickerIconButton,
  STICKY_NOTE,
  Tape,
} from "@/components/ui/journal";
import { RedListBadge } from "@/components/ui/RedListBadge";
import {
  NOTEBOOK,
  type NotebookSpecies,
  PHOTO_TIERS,
} from "@/data/so-tay/notebook";
import { REDUCED_MOTION_QUERY, useMediaQuery } from "@/hooks/use-media-query";
import { cloudinaryImageUrl } from "@/lib/cloudinary";
import { localize } from "@/lib/locale-text";
import {
  isMet,
  isPhotoTaken,
  metCount,
  pageLines,
} from "@/lib/so-tay-notebook";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";
import type { RedListStatus } from "@/types/region";
import type { ChapterProgress } from "@/types/so-tay";

/**
 * ông's field notebook as a book: a leather cover, two paper pages and a
 * spine. Species pages follow the field-guide spread (taped photo and ID
 * card on the left, handwritten notes and Út's photos on the right). Used
 * both when the player opens the notebook and when the story writes a line
 * into it.
 */

export type NotebookAnimals = ReadonlyMap<string, Animal>;

const RED_LIST_SCALE: readonly RedListStatus[] = [
  "LC",
  "NT",
  "VU",
  "EN",
  "CR",
  "EW",
  "EX",
];

const SPECIES_PAGES = NOTEBOOK.filter(({ species }) => species);

/** Pages the book shows: every species, and the clue page once it has lines. */
export function visiblePages(progress: ChapterProgress) {
  return NOTEBOOK.filter(
    (page) => page.species || pageLines(page, progress).length > 0,
  );
}

/** Cover, spine and two pages; on phones the pages stack and scroll. */
function BookFrame({
  header,
  left,
  right,
  footer,
  pageKey,
  notesFirst = false,
}: {
  header: ReactNode;
  left: ReactNode;
  right: ReactNode;
  footer: ReactNode;
  pageKey: string;
  /** On phones, where the pages stack, put the notes page on top. */
  notesFirst?: boolean;
}) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  return (
    <div
      className={cn(
        "relative flex max-h-full w-full max-w-5xl flex-col rounded-[22px] border-2 border-ink bg-[#7a4e2a] p-1.5 sm:p-2.5",
        INK_SHADOW.lg,
      )}
    >
      {/* Ribbon bookmark hanging off the top edge. */}
      <span
        aria-hidden
        className="absolute -top-1 right-20 h-12 w-4 bg-primary [clip-path:polygon(0_0,100%_0,100%_100%,50%_80%,0_100%)]"
      />
      <div className="flex items-center justify-between gap-3 px-2 pt-1 pb-2 text-paper-card">
        {header}
      </div>
      <div className="relative min-h-0 flex-1 overflow-y-auto rounded-2xl bg-paper-card">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pageKey}
            initial={reducedMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, x: -14 }}
            transition={{ duration: 0.18 }}
            className="grid md:grid-cols-2"
          >
            <div className="p-4 sm:p-6 md:pr-8">{left}</div>
            <div
              className={cn(
                "border-dashed border-paper-edge bg-(image:--gradient-notebook) bg-local p-4 sm:p-6 md:border-0 md:pl-8",
                notesFirst ? "order-first border-b-2 md:order-0" : "border-t-2",
              )}
            >
              {right}
            </div>
          </motion.div>
        </AnimatePresence>
        {/* The spine's shadow between the two pages. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-10 -translate-x-1/2 bg-linear-to-r from-transparent via-ink/15 to-transparent md:block"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-2 text-paper-card">
        {footer}
      </div>
    </div>
  );
}

/** A taped photo; faded pages show it grey, with a "fading" stamp. */
function PagePhoto({
  animal,
  faded,
  caption,
}: {
  animal: Animal | undefined;
  faded: boolean;
  caption: string;
}) {
  const t = useTranslations("soTay.notebook");
  const locale = useLocale();
  return (
    <figure className="relative mx-auto w-full max-w-sm -rotate-1 bg-white p-2.5 pb-2 shadow-(--shadow-photo)">
      <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3" />
      <div className="relative aspect-4/3 overflow-hidden bg-muted">
        {animal?.heroImage ? (
          <img
            src={cloudinaryImageUrl(animal.heroImage, 640)}
            alt={localize(animal, "name", locale)}
            className={cn(
              "size-full object-cover",
              faded && "opacity-60 grayscale",
            )}
          />
        ) : null}
        {faded ? (
          <RubberStamp
            tone="faded"
            size="lg"
            className="absolute right-2 bottom-2 rotate-12 bg-paper-card/70 font-cute text-xs leading-tight font-bold"
          >
            {t("fading")}
          </RubberStamp>
        ) : null}
      </div>
      {caption ? (
        <figcaption className="px-1 pt-2 font-cute text-base leading-snug text-ink/80">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function IdCard({ animal }: { animal: Animal }) {
  const t = useTranslations("soTay.notebook");
  const status = useTranslations("landing.species.status");
  const locale = useLocale();
  const number = new Intl.NumberFormat(locale);
  const profile = animal.profile;
  const rows: [string, ReactNode][] = [
    [t("scientific"), <i key="sci">{animal.scientificName}</i>],
  ];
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
  const diet = profile ? localize(profile, "diet", locale) : "";
  if (diet) rows.push([t("diet"), diet]);
  const habitat = profile ? localize(profile, "habitat", locale) : "";
  if (habitat) rows.push([t("habitat"), habitat]);

  return (
    <div className="overflow-hidden rounded-xl border-2 border-ink bg-paper-card">
      <p className="bg-ink px-3 py-1.5 text-xs font-semibold tracking-widest text-paper-card uppercase">
        {t("idCard")}
      </p>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] text-sm">
        {rows.map(([label, value], index) => (
          <div key={label} className="contents">
            <dt
              className={cn(
                "px-3 py-2 font-semibold text-ink/70",
                index > 0 && "border-t border-dashed border-paper-edge",
              )}
            >
              {label}
            </dt>
            <dd
              className={cn(
                "px-3 py-2 text-ink",
                index > 0 && "border-t border-dashed border-paper-edge",
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-2 border-t-2 border-ink px-3 py-3">
        <div className="grid grid-cols-7 gap-1" aria-hidden>
          {RED_LIST_SCALE.map((code) =>
            code === animal.redListStatus ? (
              <RedListBadge
                key={code}
                status={code}
                className="scale-110 justify-center font-bold shadow-sm"
              />
            ) : (
              <span
                key={code}
                className="rounded-md bg-paper-edge/40 py-0.5 text-center text-xs font-medium text-ink/45"
              >
                {code}
              </span>
            ),
          )}
        </div>
        <p className="text-xs text-ink/70">
          {t.rich("redList", {
            status: status(animal.redListStatus),
            code: animal.redListStatus,
            b: (chunks) => <b className="text-ink">{chunks}</b>,
          })}
        </p>
      </div>
    </div>
  );
}

/** Left page of a species: title, taped photo and ID card. */
function SpeciesLeft({
  page,
  animal,
  progress,
  number,
}: {
  page: NotebookSpecies;
  animal: Animal | undefined;
  progress: ChapterProgress;
  number: string;
}) {
  const t = useTranslations("soTay.notebook");
  const locale = useLocale();
  const faded = !isMet(page, progress);
  if (!animal) {
    return <p className="font-cute text-ink/70">{t("missing")}</p>;
  }
  return (
    <div className={cn("grid gap-5", faded && "text-ink/70")}>
      <header className="flex items-start justify-between gap-3 border-b-2 border-ink pb-3">
        <div className="min-w-0">
          <h3 className="font-display text-3xl leading-tight font-bold text-ink">
            {localize(animal, "name", locale)}
          </h3>
          <p className="text-sm text-ink/70 italic">{animal.scientificName}</p>
        </div>
        <span className="shrink-0 font-cute text-sm text-ink/60">{number}</span>
      </header>
      <PagePhoto
        animal={animal}
        faded={faded}
        caption={localize(animal, "tagline", locale)}
      />
      <IdCard animal={animal} />
    </div>
  );
}

/** One of the three photos a species page asks for. */
function PhotoSlot({
  page,
  tier,
  animal,
  progress,
}: {
  page: NotebookSpecies;
  tier: (typeof PHOTO_TIERS)[number];
  animal: Animal | undefined;
  progress: ChapterProgress;
}) {
  const t = useTranslations("soTay.notebook");
  const taken = isPhotoTaken(page, tier, progress);
  return (
    <figure className="grid content-start gap-1">
      <div
        className={cn(
          "relative grid aspect-square place-items-center overflow-hidden rounded-md",
          taken
            ? "rotate-1 border-4 border-white bg-muted shadow-(--shadow-photo)"
            : "border-2 border-dashed border-ink/30 bg-paper-card/60",
        )}
      >
        {taken && animal?.heroImage ? (
          <>
            <img
              src={cloudinaryImageUrl(animal.heroImage, 240)}
              alt=""
              className="size-full object-cover"
            />
            <span className="absolute top-1 right-1 rotate-6 rounded-sm bg-primary px-1.5 text-[0.65rem] font-bold text-primary-foreground">
              {t("taken")}
            </span>
          </>
        ) : (
          <Camera className="size-6 text-ink/30" aria-hidden />
        )}
      </div>
      <figcaption className="text-[0.7rem] leading-tight">
        <b className="block text-ink/80">{t(`tiers.${tier}`)}</b>
        <span className="font-cute text-ink/60">
          {t(`hints.${page.id}.${tier}`)}
        </span>
      </figcaption>
    </figure>
  );
}

/** Right page: the handwritten notes, then Út's photos and a link out. */
function NotesRight({
  page,
  animal,
  progress,
  writing,
  showLink,
}: {
  page: NotebookSpecies;
  animal: Animal | undefined;
  progress: ChapterProgress;
  writing?: { line: string; text: ReactNode };
  showLink: boolean;
}) {
  const t = useTranslations("soTay");
  const locale = useLocale();
  const lines = pageLines(page, progress, writing?.line);
  return (
    <div className="grid gap-5">
      <h4 className="flex items-center gap-2 font-cute text-xl font-bold text-primary">
        <NotebookPen className="size-5" aria-hidden />
        {t("notebook.notes")}
      </h4>
      {lines.length ? (
        <ul className="grid font-cute text-lg leading-8 text-ink">
          {lines.map(({ line, writing: now }) => (
            <li
              key={line}
              className={cn(
                "relative pl-5 before:absolute before:left-0 before:content-['–']",
                now && "text-primary",
              )}
            >
              {now && writing ? (
                <>
                  {writing.text}
                  <span
                    aria-hidden
                    className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-primary align-middle"
                  />
                </>
              ) : (
                t(`c1.${line}`)
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="font-cute text-lg leading-8 text-ink/60">
          {t("notebook.noNotes")}
        </p>
      )}
      {page.species ? (
        <div className="grid gap-2">
          <p className="font-cute font-bold text-ink/80">
            {t("notebook.photos")}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {PHOTO_TIERS.map((tier) => (
              <PhotoSlot
                key={tier}
                page={page}
                tier={tier}
                animal={animal}
                progress={progress}
              />
            ))}
          </div>
        </div>
      ) : null}
      {showLink && page.species ? (
        <Link
          href={`/${locale}/animal/${page.id}`}
          className="inline-flex w-fit items-center gap-1 font-cute font-bold text-primary hover:underline"
        >
          {t("notebook.readMore")}
          <ArrowUpRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}

/** Left page of the clue page: no species, just Út's own heading. */
function CluesLeft({ number }: { number: string }) {
  const t = useTranslations("soTay.notebook");
  return (
    <div className="grid gap-4">
      <header className="flex items-start justify-between gap-3 border-b-2 border-ink pb-3">
        <h3 className="flex items-center gap-2 font-display text-3xl font-bold text-ink">
          <Search className="size-6" aria-hidden />
          {t("clues")}
        </h3>
        <span className="font-cute text-sm text-ink/60">{number}</span>
      </header>
      <p className={cn(STICKY_NOTE, "-rotate-1 px-4 py-3 font-cute text-lg")}>
        {t("cluesNote")}
      </p>
    </div>
  );
}

/** Both pages for one notebook page, species or clues (no hooks: a plain builder). */
function pageSpread({
  page,
  animals,
  progress,
  number,
  writing,
}: {
  page: NotebookSpecies;
  animals: NotebookAnimals;
  progress: ChapterProgress;
  number: string;
  writing?: { line: string; text: ReactNode };
}) {
  const animal = animals.get(page.id);
  return {
    left: page.species ? (
      <SpeciesLeft
        page={page}
        animal={animal}
        progress={progress}
        number={number}
      />
    ) : (
      <CluesLeft number={number} />
    ),
    right: (
      <NotesRight
        page={page}
        animal={animal}
        progress={progress}
        writing={writing}
        showLink={!writing}
      />
    ),
  };
}

/** The opening spread's left page: the cover note. */
function ContentsLeft({ progress }: { progress: ChapterProgress }) {
  const t = useTranslations("soTay.notebook");
  return (
    <div className="grid content-start gap-5">
      <Eyebrow>{t("eyebrow")}</Eyebrow>
      <h3 className="font-display text-4xl leading-tight font-bold text-ink sm:text-5xl">
        {t("title")}
      </h3>
      <p
        className={cn(
          STICKY_NOTE,
          "max-w-sm -rotate-2 px-4 py-3 font-cute text-lg leading-snug",
        )}
      >
        {t("intro")}
      </p>
      <p className="font-cute text-xl text-primary">
        {t("progress", {
          met: metCount(progress),
          total: SPECIES_PAGES.length,
        })}
      </p>
    </div>
  );
}

/** The opening spread's right page: a contents page of stamps. */
function ContentsRight({
  pages,
  animals,
  progress,
  onOpen,
}: {
  pages: readonly NotebookSpecies[];
  animals: NotebookAnimals;
  progress: ChapterProgress;
  onOpen: (index: number) => void;
}) {
  const t = useTranslations("soTay.notebook");
  const locale = useLocale();
  return (
    <div className="grid gap-3">
      <h4 className="font-cute text-xl font-bold text-primary">
        {t("contents")}
      </h4>
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {pages.map((page, index) => {
          const animal = animals.get(page.id);
          const met = isMet(page, progress);
          return (
            <li key={page.id}>
              <button
                type="button"
                onClick={() => onOpen(index + 1)}
                className="grid w-full gap-1 rounded-lg border border-paper-edge bg-paper-card p-2 text-left transition-transform hover:-translate-y-0.5 hover:-rotate-1 focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span className="grid aspect-5/4 place-items-center overflow-hidden rounded bg-muted">
                  {page.species && animal?.heroImage ? (
                    <img
                      src={cloudinaryImageUrl(animal.heroImage, 240)}
                      alt=""
                      className={cn(
                        "size-full object-cover",
                        !met && "opacity-60 grayscale",
                      )}
                    />
                  ) : (
                    <Search className="size-6 text-ink/50" aria-hidden />
                  )}
                </span>
                <span className="font-cute text-xs text-ink/60">
                  {index + 1}
                </span>
                <span className="text-sm leading-tight font-bold text-ink">
                  {page.species
                    ? animal
                      ? localize(animal, "name", locale)
                      : page.id
                    : t("clues")}
                </span>
                {page.species ? (
                  <span
                    className={cn(
                      "w-fit rounded-full px-2 text-[0.7rem] font-semibold",
                      met
                        ? "bg-primary text-primary-foreground"
                        : "bg-paper-edge/50 text-ink/60",
                    )}
                  >
                    {met ? t("met") : t("fading")}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * The notebook the player opens from the HUD. Pages: contents, then each
 * visible page. Escape closes; the arrow keys turn pages.
 */
export function NotebookBook({
  progress,
  animals,
  onClose,
}: {
  progress: ChapterProgress;
  animals: NotebookAnimals;
  onClose: () => void;
}) {
  const t = useTranslations("soTay.notebook");
  const pages = visiblePages(progress);
  const total = pages.length + 1;
  const [index, setIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const turn = (by: number) =>
    setIndex((current) => Math.min(total - 1, Math.max(0, current + by)));

  useEffect(() => {
    sectionRef.current?.focus({ preventScroll: true });
  }, []);

  // On the window: a clicked contents stamp unmounts and takes focus with it.
  const keysRef = useRef({ onClose, turn });
  useEffect(() => {
    keysRef.current = { onClose, turn };
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") keysRef.current.onClose();
      else if (event.key === "ArrowRight") keysRef.current.turn(1);
      else if (event.key === "ArrowLeft") keysRef.current.turn(-1);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const number = t("page", { n: index + 1, total });
  const spread =
    index === 0
      ? {
          left: <ContentsLeft progress={progress} />,
          right: (
            <ContentsRight
              pages={pages}
              animals={animals}
              progress={progress}
              onOpen={setIndex}
            />
          ),
        }
      : pageSpread({
          page: pages[index - 1],
          animals,
          progress,
          number,
        });

  return (
    <section
      ref={sectionRef}
      role="dialog"
      aria-modal
      aria-label={t("title")}
      tabIndex={-1}
      className="absolute inset-0 z-30 flex items-center justify-center bg-ink/45 p-2 outline-none sm:p-4"
    >
      <BookFrame
        pageKey={String(index)}
        header={
          <>
            <span className="flex items-center gap-2 font-cute font-bold">
              <NotebookPen className="size-4" aria-hidden />
              {t("title")}
            </span>
            <StickerIconButton
              size="sm"
              onClick={onClose}
              aria-label={t("close")}
            >
              <X className="size-4" aria-hidden />
            </StickerIconButton>
          </>
        }
        left={spread.left}
        right={spread.right}
        footer={
          <>
            <StickerButton
              size="sm"
              disabled={index === 0}
              onClick={() => turn(-1)}
            >
              <ChevronLeft className="size-4" aria-hidden />
              <span className="sr-only sm:not-sr-only">{t("prev")}</span>
            </StickerButton>
            <span className="hidden font-cute text-xs opacity-80 sm:block">
              {t("keys")}
            </span>
            <span className="font-cute text-sm sm:hidden">{number}</span>
            <StickerButton
              size="sm"
              tone="primary"
              disabled={index === total - 1}
              onClick={() => turn(1)}
            >
              <span className="sr-only sm:not-sr-only">{t("next")}</span>
              <ChevronRight className="size-4" aria-hidden />
            </StickerButton>
          </>
        }
      />
    </section>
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
  const number = t("notebook.page", {
    n: (at < 0 ? pages.length : at) + 2,
    total: pages.length + 1,
  });
  const spread = pageSpread({
    page,
    animals,
    progress,
    number,
    writing: { line, text },
  });
  return (
    <BookFrame
      pageKey={page.id}
      notesFirst
      header={
        <span className="flex items-center gap-2 font-cute font-bold">
          <NotebookPen className="size-4" aria-hidden />
          {t("notebook.writing")}
        </span>
      }
      left={spread.left}
      right={spread.right}
      footer={
        <>
          <span className="hidden font-cute text-xs opacity-80 sm:block">
            {t("ui.hint")}
          </span>
          <span className="ml-auto">{next}</span>
        </>
      }
    />
  );
}
