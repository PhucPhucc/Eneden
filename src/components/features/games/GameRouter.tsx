"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Component, type ComponentType, type ReactNode } from "react";

import type { Locale } from "@/i18n/config";
import { getAnimalGames, validateGameConfig } from "@/lib/animal-games";
import { useUserStore } from "@/store/userStore";
import type { Animal } from "@/types/animal";
import type { AnimalGame, GameModuleProps, GameType } from "@/types/game";

function Loading() {
  const t = useTranslations("game");
  return <p role="status">{t("loading")}</p>;
}
const Quiz = dynamic(() => import("./QuizGame").then((m) => m.QuizGame), {
  loading: Loading,
});
const Matching = dynamic(
  () => import("./MatchingGame").then((m) => m.MatchingGame),
  { loading: Loading },
);
const Safari = dynamic(
  () => import("./photo-safari/PhotoSafariGame").then((m) => m.PhotoSafariGame),
  { ssr: false, loading: Loading },
);
const EcosystemArcade = dynamic(
  () =>
    import("./ecosystem-arcade/EcosystemArcadeGame").then(
      (module) => module.EcosystemArcadeGame,
    ),
  { ssr: false, loading: Loading },
);
const Typing = dynamic(() => import("./TypingGame").then((m) => m.TypingGame), {
  loading: Loading,
});

interface GameModule {
  layout: "content" | "immersive";
  validate: (game: AnimalGame) => void;
  Component: ComponentType<GameModuleProps>;
}
/** New mechanics integrate here; new scenarios are authored entirely in FireCMS. */
export const gameModules: Partial<Record<GameType, GameModule>> = {
  quiz: {
    layout: "content",
    validate: validateGameConfig,
    Component: ({ animal, game, locale, onComplete }) => (
      <Quiz
        animal={{
          ...animal,
          miniGame: { type: game.type, config: game.config },
        }}
        locale={locale}
        onComplete={onComplete}
      />
    ),
  },
  matching: {
    layout: "content",
    validate: validateGameConfig,
    Component: ({ animal, game, locale, onComplete }) => (
      <Matching
        animal={{
          ...animal,
          miniGame: { type: game.type, config: game.config },
        }}
        locale={locale}
        onComplete={onComplete}
      />
    ),
  },
  "photo-safari": {
    layout: "immersive",
    validate: validateGameConfig,
    Component: Safari,
  },
  "ecosystem-arcade": {
    layout: "immersive",
    validate: validateGameConfig,
    Component: EcosystemArcade,
  },
  typing: {
    layout: "content",
    validate: validateGameConfig,
    Component: ({ animal, game, locale, onComplete }) => (
      <Typing
        animal={{
          ...animal,
          miniGame: { type: game.type, config: game.config },
        }}
        locale={locale}
        onComplete={onComplete}
        config={game.config}
      />
    ),
  },
};

class GameBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function GameRouter({
  animal,
  locale,
  gameId,
}: {
  animal: Animal;
  locale: Locale;
  gameId?: string;
}) {
  const t = useTranslations("game");
  const completeAnimalGame = useUserStore((s) => s.completeAnimalGame);
  let games: AnimalGame[];
  try {
    games = getAnimalGames(animal).filter((game) => game.enabled);
  } catch {
    return <p role="alert">{t("invalidConfig")}</p>;
  }
  if (!games.length) return <p>{t("noGames")}</p>;
  const selected = gameId
    ? games.find((g) => g.id === gameId)
    : games.length === 1
      ? games[0]
      : undefined;
  if (gameId && !selected) return <p role="alert">{t("unavailable")}</p>;
  if (!selected)
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {games.map((game) => (
          <Link
            key={game.id}
            href={`/${locale}/animal/${animal.slug}/game/${game.id}`}
            className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-primary"
          >
            <h2 className="font-display text-xl">
              {locale === "vi" ? game.titleVi : game.titleEn}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {locale === "vi" ? game.descriptionVi : game.descriptionEn}
            </p>
            <span className="mt-4 inline-block text-sm font-semibold text-primary">
              {t("play")}
            </span>
          </Link>
        ))}
      </div>
    );
  const entry = gameModules[selected.type];
  if (!entry) return <p>{t("typeComingSoon", { type: selected.type })}</p>;
  try {
    entry.validate(selected);
  } catch {
    return <p role="alert">{t("invalidConfig")}</p>;
  }
  const Player = entry.Component;
  const onComplete = () =>
    completeAnimalGame({
      animalSlug: animal.slug,
      gameType: selected.type,
      gameId: selected.legacy ? undefined : selected.id,
    });
  return (
    <GameBoundary
      key={`${locale}:${animal.slug}:${selected.id}`}
      fallback={<p role="alert">{t("error")}</p>}
    >
      <div
        className={entry.layout === "content" ? "mx-auto max-w-3xl" : "w-full"}
      >
        <Player
          animal={animal}
          game={selected}
          locale={locale}
          onComplete={onComplete}
        />
      </div>
    </GameBoundary>
  );
}
