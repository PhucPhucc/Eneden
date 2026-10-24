"use client";

import { Play, RotateCcw, SkipForward } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  chip,
  Eyebrow,
  Handwritten,
  JournalHeading,
  JournalPage,
  PaperCard,
  StickerButton,
} from "@/components/ui/journal";
import { CHAPTER_1 } from "@/data/so-tay/chuong-1";
import { type DialogueCursor, startScene } from "@/lib/so-tay-dialogue";
import { cn } from "@/lib/utils";
import type { StoryFlag } from "@/types/so-tay";

import { DialogueBox } from "./DialogueBox";

const FLAGS: readonly StoryFlag[] = [
  "coBa.lessSpray",
  "tu.reported",
  "tu.newJob",
  "tu.ignoredOnce",
  "nest.disturbed",
];

const SCENES = Object.keys(CHAPTER_1.scenes);

/**
 * Development page for reading chapter 1 in the real dialogue box: pick a
 * scene and the starting flags, play it, and see the flags it leaves.
 */
export function SoTayPreview() {
  const t = useTranslations("soTay.preview");
  const [scene, setScene] = useState(SCENES[0]);
  const [flags, setFlags] = useState<StoryFlag[]>([]);
  const [cursor, setCursor] = useState<DialogueCursor | null>(null);
  const [result, setResult] = useState<readonly StoryFlag[] | null>(null);

  const play = (name: string, startFlags: readonly StoryFlag[] = flags) => {
    setScene(name);
    setResult(null);
    setCursor(startScene(CHAPTER_1, name, startFlags));
  };
  const finish = (endFlags: readonly StoryFlag[]) => {
    setResult(endFlags);
    setFlags([...endFlags]);
    setCursor(null);
  };
  const nextScene = SCENES[SCENES.indexOf(scene) + 1];

  return (
    <JournalPage className="px-4 py-10 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-8">
        <header className="grid gap-2">
          <Eyebrow>{CHAPTER_1.id}</Eyebrow>
          <JournalHeading level={1} size="section">
            {t("title")}
          </JournalHeading>
          <p className="max-w-3xl text-ink/70">{t("intro")}</p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
          <PaperCard variant="dashed" className="grid content-start gap-5 p-4">
            <div className="grid gap-2">
              <p className="font-cute font-bold">{t("flags")}</p>
              {FLAGS.map((flag) => (
                <label key={flag} className="flex items-center gap-2 text-sm">
                  <input
                    id={`flag-${flag}`}
                    type="checkbox"
                    checked={flags.includes(flag)}
                    onChange={(event) =>
                      setFlags((current) =>
                        event.target.checked
                          ? [...current, flag].sort()
                          : current.filter((item) => item !== flag),
                      )
                    }
                  />
                  <code className="text-xs">{flag}</code>
                </label>
              ))}
            </div>
            <div className="grid gap-1">
              <p className="font-cute font-bold">{t("scenes")}</p>
              <ul className="flex flex-wrap gap-1.5 lg:max-h-[60vh] lg:flex-col lg:flex-nowrap lg:overflow-y-auto">
                {SCENES.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      aria-pressed={name === scene}
                      onClick={() => play(name)}
                      className={cn(
                        chip({ variant: "toggle", selected: name === scene }),
                        "font-mono",
                      )}
                    >
                      {name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </PaperCard>

          <div className="grid content-start gap-4">
            <div className="min-h-64 rounded-3xl bg-[#7fae4f] bg-(image:--gradient-kraft) bg-size-[18px_18px] p-4 sm:p-8">
              {cursor ? (
                <DialogueBox
                  chapter={CHAPTER_1}
                  cursor={cursor}
                  onChange={setCursor}
                  onDone={finish}
                  onSkip={() => finish(cursor.flags)}
                />
              ) : (
                <PaperCard className="grid gap-4 p-5">
                  <code className="text-sm">{scene}</code>
                  {result ? (
                    <Handwritten>
                      {t("done")}{" "}
                      {result.length ? result.join(", ") : t("noFlags")}
                    </Handwritten>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    <StickerButton tone="primary" onClick={() => play(scene)}>
                      {result ? (
                        <RotateCcw className="size-4" aria-hidden />
                      ) : (
                        <Play className="size-4" aria-hidden />
                      )}
                      {result ? t("restart") : t("play")}
                    </StickerButton>
                    {result && nextScene ? (
                      <StickerButton onClick={() => play(nextScene)}>
                        <SkipForward className="size-4" aria-hidden />
                        {t("next")}
                      </StickerButton>
                    ) : null}
                  </div>
                </PaperCard>
              )}
            </div>
          </div>
        </div>
      </div>
    </JournalPage>
  );
}
