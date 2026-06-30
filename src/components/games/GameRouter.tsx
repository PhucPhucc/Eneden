"use client";

import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";

import { QuizGame } from "./QuizGame";

interface GameRouterProps {
  animal: Animal;
  locale: Locale;
}

export function GameRouter({ animal, locale }: GameRouterProps) {
  const commingSoon =
    "Game type &quot;{animal.miniGame.type}&quot; coming soon.";

  switch (animal.miniGame.type) {
    case "quiz":
      return <QuizGame animal={animal} locale={locale} />;
    default:
      return <p className="text-sm text-muted-foreground">{commingSoon}</p>;
  }
}
