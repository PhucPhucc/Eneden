"use client";

import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";

import { MatchingGame } from "./MatchingGame";
import { QuizGame } from "./QuizGame";

interface GameRouterProps {
  animal: Animal;
  locale: Locale;
}

export function GameRouter({ animal, locale }: GameRouterProps) {
  switch (animal.miniGame.type) {
    case "quiz":
      return <QuizGame animal={animal} locale={locale} />;
    case "matching":
      return <MatchingGame animal={animal} locale={locale} />;
    default:
      return (
        <p className="text-sm text-muted-foreground">
          Game type &quot;{animal.miniGame.type}&quot; coming soon.
        </p>
      );
  }
}
