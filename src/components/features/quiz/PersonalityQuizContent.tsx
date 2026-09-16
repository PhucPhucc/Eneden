"use client";

import { toPng } from "html-to-image";
import { DownloadIcon, Share2Icon, SparklesIcon } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import type { Locale } from "@/i18n/config";
import { useAllAnimals } from "@/lib/queries";
import { useUserStore } from "@/store/userStore";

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
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const completePersonalityQuiz = useUserStore(
    (s) => s.completePersonalityQuiz,
  );
  const {
    data: animals = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useAllAnimals();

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
      if (animals.some((animal) => animal.slug === slug)) {
        completePersonalityQuiz();
      }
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

  if (
    isLoading ||
    isError ||
    animals.length === 0 ||
    (resultSlug && !resultAnimal)
  ) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6">
        <CatalogFeedback
          loading={isLoading}
          error={error}
          onRetry={() => {
            setStep(0);
            setResultSlug(null);
            setScores({ water: 0, forest: 0, sky: 0, night: 0 });
            void refetch();
          }}
        />
      </div>
    );
  }

  if (resultSlug && resultAnimal) {
    const handleDownload = async () => {
      if (!cardRef.current) return;
      setIsDownloading(true);
      try {
        const dataUrl = await toPng(cardRef.current, {
          pixelRatio: 3,
          cacheBust: true,
        });
        const link = document.createElement("a");
        link.download = `eneden-${resultSlug}-story.png`;
        link.href = dataUrl;
        link.click();
      } finally {
        setIsDownloading(false);
      }
    };

    const handleShare = async () => {
      const url = `${window.location.origin}/${locale}/animal/${resultSlug}`;
      try {
        if (navigator.share) {
          await navigator.share({ title: resultName, url });
          return;
        }
        await navigator.clipboard.writeText(url);
        setIsShareOpen(true);
      } catch {
        setIsShareOpen(false);
      }
    };

    return (
      <div className="mx-auto max-w-sm px-4 py-16">
        <div
          ref={cardRef}
          className="relative flex aspect-[9/16] flex-col justify-between overflow-hidden rounded-3xl bg-emerald-950 p-6 text-white shadow-xl"
        >
          <Image
            src={resultAnimal.heroImage}
            alt=""
            fill
            sizes="360px"
            className="object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/75 via-emerald-950/25 to-emerald-950" />
          <div>
            <p className="relative text-xs uppercase tracking-widest text-amber-200">
              {t("logoText")}
            </p>
            <h1 className="relative mt-2 font-display text-2xl font-bold leading-tight">
              {t("resultTitle")}
            </h1>
          </div>
          <div className="relative flex flex-1 flex-col items-center justify-center gap-4 py-6">
            <SparklesIcon className="size-10 text-amber-200" />
            <p className="text-center font-display text-3xl font-bold">
              {resultName}
            </p>
            <p className="text-center text-sm italic text-white/75">
              {resultAnimal.scientificName}
            </p>
          </div>
          <p className="relative text-center text-xs text-white/70">
            {t("linkText")}
          </p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={isDownloading}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            <DownloadIcon className="size-4" />
            {isDownloading ? "..." : t("download")}
          </button>
          <button
            type="button"
            onClick={() => void handleShare()}
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 text-sm font-medium text-foreground"
          >
            <Share2Icon className="size-4" />
            {isShareOpen ? t("linkCopied") : t("shareResult")}
          </button>
        </div>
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
