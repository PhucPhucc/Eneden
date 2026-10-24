"use client";

import { PhoneCall, X } from "lucide-react";
import { motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import Image from "@/components/ui/image";
import {
  ANSWER_LETTER,
  answerLetter,
  answerOption,
  JOURNAL_OVERLAY,
  JournalHeading,
  PaperCard,
  polaroid,
  POLAROID_WINDOW,
  StickerButton,
  STICKY_NOTE,
} from "@/components/ui/journal";
import { RESCUE_CHOICES, WILDLIFE_HOTLINE } from "@/data/ranger";
import { localize, localized } from "@/lib/locale-text";
import { seededShuffle, trapThreatCard } from "@/lib/ranger-spawn";
import { cn } from "@/lib/utils";
import type { Animal, AnimalDietType, AnimalThreatKind } from "@/types/animal";
import type { TrapKind } from "@/types/ranger";

const DIETS: readonly AnimalDietType[] = [
  "carnivore",
  "herbivore",
  "omnivore",
  "piscivore",
  "insectivore",
];

function Portrait({ animal }: { animal: Animal }) {
  const locale = useLocale();
  return (
    <span
      className={cn(polaroid({ size: "sm" }), "block w-24 shrink-0 -rotate-3")}
    >
      <span className={cn(POLAROID_WINDOW, "aspect-square")}>
        <Image
          src={animal.heroImage}
          alt={localize(animal, "name", locale)}
          fill
          sizes="96px"
          className="object-cover"
        />
      </span>
    </span>
  );
}

function Shell({
  children,
  labelledBy,
}: {
  children: React.ReactNode;
  labelledBy: string;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      className={cn(
        "absolute inset-0 z-30 flex items-center justify-center overflow-y-auto p-4",
        JOURNAL_OVERLAY,
      )}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, rotate: -1 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        className="w-full max-w-lg"
      >
        <PaperCard className="p-5 sm:p-6">{children}</PaperCard>
      </motion.div>
    </div>
  );
}

/** The trap question: what to do with a trapped wild animal. */
export function RescueDialog({
  animal,
  trap,
  threat,
  onDone,
}: {
  animal: Animal;
  trap: TrapKind;
  threat: AnimalThreatKind;
  onDone: (rightChoice: boolean) => void;
}) {
  const t = useTranslations("ranger");
  const locale = useLocale();
  const [choice, setChoice] = useState<string | null>(null);
  const name = localize(animal, "name", locale);
  const card = trapThreatCard(animal, threat);
  const right = RESCUE_CHOICES[0];
  const order = seededShuffle(RESCUE_CHOICES, animal.slug);

  return (
    <Shell labelledBy="rescue-title">
      <div className="flex gap-4">
        <Portrait animal={animal} />
        <div>
          <JournalHeading id="rescue-title" level={2} size="small">
            {t("rescue.title", { name, trap: t(`traps.${trap}`) })}
          </JournalHeading>
          {card ? (
            <p className="mt-2 text-sm text-ink/80">
              {t("fact.threat", {
                name,
                title: localize(card, "title", locale),
              })}
            </p>
          ) : null}
        </div>
      </div>
      <p className="mt-5 font-cute text-lg font-semibold">{t("rescue.ask")}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {order.map((id, index) => (
          <li key={id}>
            <button
              type="button"
              autoFocus={index === 0}
              disabled={choice !== null}
              onClick={() => setChoice(id)}
              className={cn(
                answerOption({
                  state: !choice
                    ? "idle"
                    : id === right
                      ? "correct"
                      : id === choice
                        ? "wrong"
                        : "dimmed",
                }),
                "w-full text-sm sm:text-base",
              )}
            >
              <span className={ANSWER_LETTER}>{answerLetter(index)}</span>
              {t(`rescue.choices.${id}.label`)}
            </button>
          </li>
        ))}
      </ul>
      {choice ? (
        <div role="status" className="mt-4">
          <p
            className={cn(
              "font-display text-xl font-bold",
              choice === right ? "text-primary" : "text-stamp",
            )}
          >
            {choice === right ? t("rescue.right") : t("rescue.wrong")}
          </p>
          <p className="mt-1 text-sm">{t(`rescue.choices.${choice}.why`)}</p>
          {choice === right ? null : (
            <p className="mt-1 text-sm text-ink/80">
              {t(`rescue.choices.${right}.why`)}
            </p>
          )}
          <StickerButton
            tone="primary"
            className="mt-4"
            autoFocus
            onClick={() => onDone(choice === right)}
          >
            {t("rescue.continue")}
          </StickerButton>
        </div>
      ) : null}
    </Shell>
  );
}

/** Feeding each delivered animal at the station, one question each. */
export function CareDialog({
  animals,
  onDone,
}: {
  animals: Animal[];
  onDone: () => void;
}) {
  const t = useTranslations("ranger.care");
  const locale = useLocale();
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const animal = animals[index];
  if (!animal) return null;
  const name = localize(animal, "name", locale);
  const right = animal.profile?.dietType;
  const options = right
    ? seededShuffle(
        [
          right,
          ...seededShuffle(
            DIETS.filter((diet) => diet !== right),
            animal.slug,
          ).slice(0, 2),
        ],
        `${animal.slug}:care`,
      )
    : [];
  const diet = localized(
    locale,
    animal.profile?.dietVi,
    animal.profile?.dietEn,
  );
  const last = index === animals.length - 1;
  const answered = choice !== null || !right;

  return (
    <Shell labelledBy="care-title">
      <div className="flex gap-4">
        <Portrait animal={animal} />
        <div>
          <JournalHeading id="care-title" level={2} size="small">
            {t("title", { name })}
          </JournalHeading>
          {right ? (
            <p className="mt-2 font-cute text-lg">{t("ask", { name })}</p>
          ) : null}
        </div>
      </div>
      {right ? (
        <ul className="mt-4 flex flex-col gap-2">
          {options.map((id, optionIndex) => (
            <li key={id}>
              <button
                type="button"
                autoFocus={optionIndex === 0}
                disabled={choice !== null}
                onClick={() => setChoice(id)}
                className={cn(
                  answerOption({
                    state: !choice
                      ? "idle"
                      : id === right
                        ? "correct"
                        : id === choice
                          ? "wrong"
                          : "dimmed",
                  }),
                  "w-full text-sm sm:text-base",
                )}
              >
                <span className={ANSWER_LETTER}>
                  {answerLetter(optionIndex)}
                </span>
                {t(`diets.${id}`)}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {answered ? (
        <div role="status" className="mt-4">
          {choice ? (
            <p
              className={cn(
                "font-display text-xl font-bold",
                choice === right ? "text-primary" : "text-stamp",
              )}
            >
              {choice === right ? t("right") : t("wrong")}
            </p>
          ) : null}
          {diet ? <p className="mt-1 text-sm">{t("fact", { diet })}</p> : null}
          <StickerButton
            tone="primary"
            className="mt-4"
            autoFocus
            onClick={() => {
              if (last) {
                onDone();
              } else {
                setIndex(index + 1);
                setChoice(null);
              }
            }}
          >
            {last ? t("done") : t("next")}
          </StickerButton>
        </div>
      ) : null}
    </Shell>
  );
}

/** Sticky note after clearing an empty trap: the real threat and what to do. */
export function FactNote({
  animal,
  trap,
  threat,
  onClose,
}: {
  animal: Animal | undefined;
  trap: TrapKind;
  threat: AnimalThreatKind;
  onClose: () => void;
}) {
  const t = useTranslations("ranger");
  const locale = useLocale();
  const card = trapThreatCard(animal, threat);
  const action = card ? localize(card, "action", locale) : "";
  const description = card ? localize(card, "description", locale) : "";

  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: -12, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: 1 }}
      exit={{ opacity: 0, y: -12 }}
      className={cn(
        STICKY_NOTE,
        "pointer-events-auto relative w-[min(26rem,calc(100%-2rem))] rounded-lg pr-10",
      )}
    >
      <button
        type="button"
        aria-label={t("fact.close")}
        onClick={onClose}
        className="absolute top-2 right-2 rounded-full p-1 hover:bg-ink/10"
      >
        <X className="size-4" aria-hidden />
      </button>
      <p className="font-display text-lg font-bold">
        {t("fact.cleared", { trap: t(`traps.${trap}`) })}
      </p>
      {card && animal ? (
        <p className="mt-1 text-sm">
          {t("fact.threat", {
            name: localize(animal, "name", locale),
            title: localize(card, "title", locale),
          })}
        </p>
      ) : null}
      {description ? <p className="mt-1 text-sm">{description}</p> : null}
      {action ? (
        <p className="mt-1 text-sm">
          <span className="font-semibold">{t("fact.action")}</span> {action}
        </p>
      ) : null}
      <p className="mt-2 flex items-start gap-1.5 text-xs">
        <PhoneCall className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        {t("fact.hotline", { hotline: WILDLIFE_HOTLINE })}
      </p>
    </motion.div>
  );
}
