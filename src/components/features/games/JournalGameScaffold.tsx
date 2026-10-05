"use client";

import {
  Home,
  Leaf,
  PawPrint,
  Play,
  RotateCcw,
  Route,
  Trees,
  Waves,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  Chip,
  Handwritten,
  JournalHeading,
  PaperCard,
  StickerButton,
  Tape,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";
import type { GameModuleProps } from "@/types/game";

/** Interaction scaffold only. No completion is awarded until rules are implemented. */
export function JournalGameScaffold({
  animal,
  game,
  locale,
}: {
  animal: Pick<GameModuleProps["animal"], "nameVi" | "nameEn">;
  game: Pick<GameModuleProps["game"], "type" | "titleVi" | "titleEn">;
  locale: GameModuleProps["locale"];
}) {
  const t = useTranslations("game.scaffold");
  const route = game.type === "path-home";
  const kind = route ? "path" : "habitat";
  const [started, setStarted] = useState(false);
  const [cells, setCells] = useState<number[]>(Array(9).fill(0));
  const [selected, setSelected] = useState(1);
  const items = [Trees, Waves, Home];
  const name = locale === "vi" ? animal.nameVi : animal.nameEn;
  const title =
    (locale === "vi" ? game.titleVi : game.titleEn) || t(`${kind}.title`);

  function reset() {
    setCells(Array(9).fill(0));
    setSelected(1);
  }

  return (
    <PaperCard className="relative mx-auto max-w-3xl p-5 sm:p-8">
      <Tape className="-top-3 left-8 -rotate-3" />
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="grid size-20 place-items-center rounded-full border-2 border-ink bg-accent">
          <PawPrint className="size-9" aria-hidden />
        </span>
        <Handwritten className="font-bold">{name}</Handwritten>
        <Chip>{t("badge")}</Chip>
        <JournalHeading level={2} size="chapter">
          {title}
        </JournalHeading>
        <p className="max-w-lg leading-relaxed text-ink/70">
          {t(`${kind}.intro`)}
        </p>
      </div>
      {!started ? (
        <>
          <ol className="mt-7 grid gap-3 sm:grid-cols-3">
            {(["one", "two", "three"] as const).map((step) => (
              <li key={step}>
                <PaperCard variant="dashed" className="h-full p-4">
                  <Handwritten className="font-bold text-primary">
                    {t(`${kind}.${step}`)}
                  </Handwritten>
                </PaperCard>
              </li>
            ))}
          </ol>
          <p className="mt-5 rounded-2xl border-2 border-dashed border-paper-edge p-4 text-sm text-ink/70">
            {t("notice")}
          </p>
          <div className="mt-6 flex justify-center">
            <StickerButton tone="primary" onClick={() => setStarted(true)}>
              <Play className="size-4" aria-hidden />
              {t("start")}
            </StickerButton>
          </div>
        </>
      ) : (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Chip>{t(`${kind}.board`)}</Chip>
            <StickerButton onClick={reset}>
              <RotateCcw className="size-4" aria-hidden />
              {t("reset")}
            </StickerButton>
          </div>
          {!route && (
            <div
              className="flex flex-wrap justify-center gap-2"
              role="group"
              aria-label={t("palette")}
            >
              {items.map((Icon, index) => (
                <StickerButton
                  key={index}
                  aria-pressed={selected === index + 1}
                  tone={selected === index + 1 ? "primary" : "paper"}
                  onClick={() => setSelected(index + 1)}
                >
                  <Icon className="size-4" aria-hidden />
                  {t(`item${index + 1}`)}
                </StickerButton>
              ))}
              <StickerButton
                aria-pressed={selected === 0}
                tone={selected === 0 ? "primary" : "paper"}
                onClick={() => setSelected(0)}
              >
                {t("erase")}
              </StickerButton>
            </div>
          )}
          <div
            className="mx-auto grid max-w-sm grid-cols-3 gap-3"
            role="group"
            aria-label={t(`${kind}.board`)}
          >
            {cells.map((value, index) => {
              const fixed = route && (index === 0 || index === 8);
              const Icon = route
                ? index === 0
                  ? PawPrint
                  : index === 8
                    ? Home
                    : Route
                : items[value - 1];
              return (
                <button
                  key={index}
                  type="button"
                  disabled={fixed}
                  aria-label={t(route ? "rotateCell" : "placeCell", {
                    number: index + 1,
                    value,
                  })}
                  onClick={() =>
                    setCells((current) =>
                      current.map((cell, i) =>
                        i === index
                          ? route
                            ? (cell + 1) % 4
                            : selected
                          : cell,
                      ),
                    )
                  }
                  className={cn(
                    "grid aspect-square place-items-center rounded-2xl border-2 border-ink bg-paper-card shadow-[3px_3px_0_0_var(--ink)] focus-visible:outline-2 focus-visible:outline-primary",
                    fixed && "bg-accent",
                    !route && value > 0 && "bg-tape",
                  )}
                >
                  {Icon ? (
                    <Icon
                      aria-hidden
                      className={cn(
                        "size-9 text-primary",
                        route &&
                          !fixed &&
                          ["rotate-0", "rotate-90", "rotate-180", "-rotate-90"][
                            value
                          ],
                      )}
                    />
                  ) : (
                    <Leaf aria-hidden className="size-6 text-paper-edge" />
                  )}
                </button>
              );
            })}
          </div>
          <p
            role="status"
            className="rounded-2xl border-2 border-dashed border-paper-edge p-4 text-center text-sm text-ink/70"
          >
            {t("notice")}
          </p>
          <div className="flex justify-center">
            <StickerButton
              onClick={() => {
                reset();
                setStarted(false);
              }}
            >
              {t("back")}
            </StickerButton>
          </div>
        </div>
      )}
    </PaperCard>
  );
}
