"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Component, type ComponentType, type ReactNode } from "react";

import {
  handwritten,
  JournalHeading,
  PaperCard,
  paperCard,
  Tape,
  tiltAt,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { getAnimalGames, validateGameConfig } from "@/lib/animal-games";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/userStore";
import type { Animal } from "@/types/animal";
import type { AnimalGame, GameModuleProps, GameType } from "@/types/game";

function Loading() {
  const t = useTranslations("game");
  return (
    <p role="status" className="font-cute text-lg text-ink/70">
      {t("loading")}
    </p>
  );
}
const Quiz = dynamic(() => import("./QuizGame").then((m) => m.QuizGame), {
  loading: Loading,
});
const Matching = dynamic(
  () => import("./MatchingGame").then((m) => m.MatchingGame),
  { loading: Loading },
);
const CraneFlight = dynamic(
  () => import("./crane-flight/CraneFlightGame").then((m) => m.CraneFlightGame),
  { ssr: false, loading: Loading },
);
const OtterRiver = dynamic(
  () => import("./otter-river/OtterRiverGame").then((m) => m.OtterRiverGame),
  { ssr: false, loading: Loading },
);
const EcosystemArcade = dynamic(
  () =>
    import("./ecosystem-arcade/EcosystemArcadeGame").then(
      (module) => module.EcosystemArcadeGame,
    ),
  { ssr: false, loading: Loading },
);

const JournalScaffold = dynamic(
  () =>
    import("./JournalGameScaffold").then(
      (module) => module.JournalGameScaffold,
    ),
  { loading: Loading },
);

const Typing = dynamic(
  () => import("./TypingGame").then((module) => module.TypingGame),
  { loading: Loading },
);

interface GameModule {
  layout: "content" | "immersive";
  validate: (game: AnimalGame) => void;
  Component: ComponentType<GameModuleProps>;
}
/** New mechanics integrate here; new scenarios are authored entirely in FireCMS. */
export const gameModules: Partial<Record<GameType, GameModule>> = {
  "path-home": {
    layout: "content",
    validate: validateGameConfig,
    Component: (props) => <JournalScaffold {...props} />,
  },
  "habitat-builder": {
    layout: "content",
    validate: validateGameConfig,
    Component: (props) => <JournalScaffold {...props} />,
  },
  typing: {
    layout: "content",
    validate: validateGameConfig,
    Component: Typing,
  },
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
  "migration-journey": {
    layout: "immersive",
    validate: validateGameConfig,
    Component: CraneFlight,
  },
  "forest-guardian": {
    layout: "immersive",
    validate: validateGameConfig,
    Component: OtterRiver,
  },
  "ecosystem-arcade": {
    layout: "immersive",
    validate: validateGameConfig,
    Component: EcosystemArcade,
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

/** Empty, unavailable and error states, as a pencilled note on the page. */
function GameNotice({
  children,
  alert = false,
}: {
  children: ReactNode;
  alert?: boolean;
}) {
  return (
    <PaperCard
      variant="dashed"
      role={alert ? "alert" : "status"}
      className="mx-auto max-w-xl px-6 py-10 text-center"
    >
      <p className={handwritten({ size: "lg", tone: "muted" })}>{children}</p>
    </PaperCard>
  );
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
    return <GameNotice alert>{t("invalidConfig")}</GameNotice>;
  }
  if (!games.length) return <GameNotice>{t("noGames")}</GameNotice>;
  const selected = gameId
    ? games.find((g) => g.id === gameId)
    : games.length === 1
      ? games[0]
      : undefined;
  if (gameId && !selected)
    return <GameNotice alert>{t("unavailable")}</GameNotice>;
  if (!selected)
    return (
      <ul className="grid gap-6 sm:grid-cols-2">
        {games.map((game, index) => (
          <li key={game.id} className={tiltAt(index)}>
            <Link
              href={`/${locale}/animal/${animal.slug}/game/${game.id}`}
              className={cn(
                paperCard({ radius: "2xl", shadow: "md" }),
                "group flex h-full flex-col p-6 transition-transform hover:-translate-y-1 focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-none",
              )}
            >
              <Tape size="sm" className="-top-2.5 left-8 -rotate-6" />
              <JournalHeading level={2} size="card">
                {locale === "vi" ? game.titleVi : game.titleEn}
              </JournalHeading>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">
                {locale === "vi" ? game.descriptionVi : game.descriptionEn}
              </p>
              <span className="font-cute mt-auto pt-4 text-base font-bold text-primary">
                {t("play")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    );
  const entry = gameModules[selected.type];
  if (!entry)
    return (
      <GameNotice>{t("typeComingSoon", { type: selected.type })}</GameNotice>
    );
  try {
    entry.validate(selected);
  } catch {
    return <GameNotice alert>{t("invalidConfig")}</GameNotice>;
  }
  const Player = entry.Component;
  // The only place games record Passport progress: one event per game id.
  const onComplete = () =>
    completeAnimalGame({
      animalSlug: animal.slug,
      gameId: selected.id,
      name: { vi: animal.nameVi, en: animal.nameEn },
    });
  return (
    <GameBoundary
      key={`${locale}:${animal.slug}:${selected.id}`}
      fallback={<GameNotice alert>{t("error")}</GameNotice>}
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
