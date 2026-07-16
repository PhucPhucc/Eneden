"use client";

import { Share2Icon, SparklesIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import type { Locale } from "@/i18n/config";
import { useAllAnimals } from "@/lib/queries";
import { useUserStore } from "@/store/userStore";

import { ShareAchievementModal } from "../passport/ShareAchievementModal";

interface PersonalityQuizPageProps {
  locale: Locale;
}

type Trait = "water" | "forest" | "sky" | "night";

interface Question {
  id: string;
  textVi: string;
  textEn: string;
  traits: Trait[];
}

const QUESTIONS: Question[] = [
  {
    id: "q1",
    textVi: "Cuối tuần bạn thích làm gì nhất?",
    textEn: "What do you enjoy most on weekends?",
    traits: ["water", "forest", "sky", "night"],
  },
  {
    id: "q2",
    textVi: "Bạn cảm thấy bình yên nhất khi nào?",
    textEn: "When do you feel most at peace?",
    traits: ["sky", "water", "forest", "night"],
  },
  {
    id: "q3",
    textVi: "Bạn là người thích phiêu lưu hay ổn định?",
    textEn: "Are you adventurous or steady?",
    traits: ["sky", "night", "water", "forest"],
  },
  {
    id: "q4",
    textVi: "Môi trường nào thu hút bạn nhất?",
    textEn: "Which environment attracts you most?",
    traits: ["water", "forest", "sky", "night"],
  },
  {
    id: "q5",
    textVi: "Bạn muốn được nhớ đến vì điều gì?",
    textEn: "What do you want to be remembered for?",
    traits: ["sky", "water", "forest", "night"],
  },
];

const TRAIT_TO_SLUG: Record<Trait, string> = {
  water: "rai-ca",
  forest: "ran-ho-mang",
  sky: "seu-dau-do",
  night: "ran-ho-mang",
};

export function PersonalityQuizContent({ locale }: PersonalityQuizPageProps) {
  const t = useTranslations("personalityQuiz");
  const { user } = useAuth();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const completePersonalityQuiz = useUserStore(
    (s) => s.completePersonalityQuiz,
  );
  const { data: animals = [] } = useAllAnimals();

  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<Trait, number>>({
    water: 0,
    forest: 0,
    sky: 0,
    night: 0,
  });
  const [resultSlug, setResultSlug] = useState<string | null>(null);

  const handleAnswer = (traitIndex: number) => {
    const q = QUESTIONS[step];
    const trait = q.traits[traitIndex];
    const nextScores = { ...scores, [trait]: scores[trait] + 1 };
    setScores(nextScores);

    if (step + 1 >= QUESTIONS.length) {
      const winner = (Object.entries(nextScores) as [Trait, number][]).sort(
        (a, b) => b[1] - a[1],
      )[0][0];
      const slug = TRAIT_TO_SLUG[winner];
      setResultSlug(slug);
      completePersonalityQuiz();
    } else {
      setStep((s) => s + 1);
    }
  };

  const resultAnimal = animals.find((a) => a.slug === resultSlug);
  const resultName = resultAnimal
    ? locale === "vi"
      ? resultAnimal.nameVi
      : resultAnimal.nameEn
    : "";

  if (resultSlug && resultAnimal) {
    const shareBtnText = locale === "vi" ? "Chia sẻ kết quả" : "Share Result";
    const mockUnlock = {
      type: "stamp" as const,
      id: "tarot_done",
      titleVi: "Hồn Hoang ĐBSCL",
      titleEn: "Mekong Wild Spirit",
      descriptionVi: "Hoàn thành trắc nghiệm tính cách động vật hoang dã.",
      descriptionEn: "Completed wild animal personality quiz.",
    };

    return (
      <div className="mx-auto max-w-sm px-4 py-16">
        <div
          ref={cardRef}
          className="aspect-[9/16] overflow-hidden rounded-3xl bg-gradient-to-b from-primary/20 via-background to-accent/20 p-6 flex flex-col justify-between shadow-xl"
        >
          <div>
            <p className="text-xs uppercase tracking-widest text-primary">
              {t("logoText")}
            </p>
            <h1 className="font-display mt-2 text-2xl font-bold leading-tight">
              {t("resultTitle")}
            </h1>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-6">
            <SparklesIcon className="size-10 text-primary" />
            <p className="font-display text-3xl font-bold text-center">
              {resultName}
            </p>
            <p className="text-center text-sm text-muted-foreground italic">
              {resultAnimal.scientificName}
            </p>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {t("linkText")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsShareOpen(true)}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-medium text-primary-foreground cursor-pointer"
        >
          <Share2Icon className="size-4" />
          {shareBtnText}
        </button>

        <ShareAchievementModal
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          unlock={mockUnlock}
          locale={locale}
          userName={
            user?.displayName ||
            (locale === "vi" ? "Nhà thám hiểm" : "Explorer")
          }
        />
      </div>
    );
  }

  const q = QUESTIONS[step];
  const question = locale === "vi" ? q.textVi : q.textEn;
  const options = [
    t("options.adventurous"),
    t("options.calm"),
    t("options.social"),
    t("options.thoughtful"),
  ];

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <motion.div
        key={q.id}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="rounded-2xl border border-border bg-card p-8"
      >
        <p className="mb-2 text-sm text-muted-foreground">
          {t("progress", { current: step + 1, total: QUESTIONS.length })}
        </p>
        <h2 className="font-display mb-8 text-xl font-semibold">{question}</h2>
        <div className="grid gap-3">
          {options.map((opt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleAnswer(i)}
              className="rounded-xl border border-border bg-background px-4 py-3 text-left text-sm hover:border-primary hover:bg-primary/5 transition-colors"
            >
              {opt}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
