"use client";

import {
  BadgeCheckIcon,
  LogOutIcon,
  Share2Icon,
  SparklesIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { Footer } from "@/components/features/landing/footer";
import { Nav } from "@/components/features/landing/nav";
import { useAuth } from "@/components/providers/auth-provider";
import type { Locale } from "@/i18n/config";
import {
  getPassportAchievementGroups,
  getPassportStats,
  PASSPORT_ACHIEVEMENT_CATEGORIES,
} from "@/lib/passport-dashboard";
import { useUserStore } from "@/store/userStore";
import type {
  AchievementProgress,
  UnlockNotification,
  UserGamificationProgress,
} from "@/types/gamification";

import { AchievementList } from "./components/AchievementList";
import { Reveal } from "./components/Reveal";
import { StampGrid } from "./components/StampGrid";
import { StatCard } from "./components/StatCard";
import { ShareAchievementModal } from "./ShareAchievementModal";
import { SharePassportModal } from "./SharePassportModal";

export function PassportContent() {
  const t = useTranslations("passport");
  const locale = useLocale();
  const isVietnamese = locale === "vi";
  const { user, isLoading, isConfigured, signInWithGoogle, signOut } =
    useAuth();
  const [authError, setAuthError] = useState<string | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareUnlock, setShareUnlock] = useState<UnlockNotification | null>(
    null,
  );

  const handleShareAchievement = (item: AchievementProgress) => {
    setShareUnlock({
      type: "achievement",
      id: item.definition.id,
      rarity: item.definition.rarity,
      titleVi: item.definition.titleVi,
      titleEn: item.definition.titleEn,
      descriptionVi: item.definition.descriptionVi,
      descriptionEn: item.definition.descriptionEn,
    });
  };

  const stamps = useUserStore((state) => state.stamps);
  const achievements = useUserStore((state) => state.achievements);
  const discountCodes = useUserStore((state) => state.discountCodes);
  const trackedActions = useUserStore((state) => state.trackedActions);
  const syncStatus = useUserStore((state) => state.syncStatus);
  const syncError = useUserStore((state) => state.syncError);

  const progress: UserGamificationProgress = {
    stamps,
    achievements,
    discountCodes,
    trackedActions,
  };
  const stats = getPassportStats(progress);

  let rankTitle = t("rank.apprentice");
  if (stamps.length >= 5) {
    rankTitle = t("rank.champion");
  } else if (stamps.length >= 2) {
    rankTitle = t("rank.ranger");
  }

  const achievementGroups = getPassportAchievementGroups(progress);
  const visibleError = authError ?? syncError;
  const syncStatusKey = isLoading ? "syncing" : syncStatus;
  const syncTitle = !isConfigured
    ? t("sync.unavailable")
    : user
      ? t("sync.signedIn")
      : t("sync.signedOut");

  const syncDescription = !isConfigured
    ? t("sync.unavailableDescription")
    : user
      ? t("sync.savedAs", {
          email: user.email ?? user.displayName ?? t("sync.accountFallback"),
        })
      : t("sync.prompt");
  const isAuthDisabled = isLoading || (!isConfigured && !user);

  const handleAuthAction = async () => {
    setAuthError(null);

    try {
      if (user) {
        await signOut();
      } else {
        await signInWithGoogle();
      }
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : t("sync.authError"),
      );
    }
  };

  return (
    <div className="dark min-h-[100dvh] bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="fog-layer" />
      </div>
      <Nav />

      <main className="relative z-10 overflow-hidden pt-28 md:pt-32">
        <div className="absolute inset-x-0 top-0 -z-10 h-96 bg-[var(--gradient-hero)] opacity-30 blur-3xl" />

        <section className="px-6 pb-16 md:px-8 md:pb-20">
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.35fr_0.65fr]">
            <Reveal
              instant
              className="rounded-3xl border border-border bg-card/70 p-7 ring-1 ring-white/5 backdrop-blur-xl md:p-10"
            >
              <div className="flex max-w-3xl flex-col items-start">
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-1.5 font-body text-xs font-medium uppercase tracking-[0.16em] text-accent">
                  <SparklesIcon
                    size={14}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  {t("eyebrow")}
                </span>
                <h1 className="mt-6 font-display text-4xl leading-tight tracking-tight text-foreground md:text-6xl">
                  {t("title")}
                </h1>
                <p className="mt-5 max-w-2xl font-body text-base font-light leading-relaxed text-muted-foreground md:text-lg">
                  {t("subtitle")}
                </p>
                <button
                  type="button"
                  onClick={() => setIsShareOpen(true)}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-body text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/85 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
                >
                  <Share2Icon size={16} strokeWidth={1.8} />
                  {t("sharePassport")}
                </button>
              </div>
            </Reveal>

            <Reveal instant>
              <aside className="h-full rounded-3xl border border-border bg-card/85 p-6 ring-1 ring-white/5 backdrop-blur-xl">
                <div className="flex items-start gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <BadgeCheckIcon
                      size={20}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl leading-tight text-foreground">
                      {syncTitle}
                    </h2>
                    <p className="mt-2 font-body text-sm font-light leading-relaxed text-muted-foreground">
                      {syncDescription}
                    </p>
                  </div>
                </div>

                {visibleError ? (
                  <p className="mt-4 rounded-xl border border-destructive/25 bg-destructive/10 p-3 font-body text-sm text-destructive">
                    {visibleError}
                  </p>
                ) : null}

                <button
                  type="button"
                  disabled={isAuthDisabled}
                  onClick={() => void handleAuthAction()}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-body text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {user ? (
                    <LogOutIcon
                      size={16}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  ) : (
                    <SparklesIcon
                      size={16}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  )}
                  {user ? t("sync.signOut") : t("sync.signIn")}
                </button>

                <p className="mt-4 font-body text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  {isConfigured
                    ? t(`sync.status.${syncStatusKey}`)
                    : t("sync.status.localOnly")}
                </p>
              </aside>
            </Reveal>
          </div>
        </section>

        <section className="px-6 pb-14 md:px-8">
          <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-3">
            <Reveal>
              <StatCard label={t("stats.stamps")} value={stats.stamps} />
            </Reveal>
            <Reveal delay={0.05}>
              <StatCard
                label={t("stats.achievements")}
                value={stats.achievements}
              />
            </Reveal>
            <Reveal delay={0.1}>
              <StatCard label={t("stats.actions")} value={stats.actions} />
            </Reveal>
          </div>
        </section>

        <section
          id="achievements"
          className="scroll-mt-28 border-t border-border px-6 py-14 md:px-8 md:py-16"
        >
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <div className="max-w-3xl">
                <h2 className="font-display text-3xl leading-tight tracking-tight text-foreground md:text-4xl">
                  {t("stamps.title")}
                </h2>
                <p className="mt-3 font-body text-sm font-light leading-relaxed text-muted-foreground md:text-base">
                  {t("stamps.description")}
                </p>
              </div>
            </Reveal>

            <StampGrid stamps={stamps} isVietnamese={isVietnamese} />
          </div>
        </section>

        <section className="border-t border-border px-6 py-14 md:px-8 md:py-16">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <div className="max-w-3xl">
                <h2 className="font-display text-3xl leading-tight tracking-tight text-foreground md:text-4xl">
                  {t("achievements.title")}
                </h2>
                <p className="mt-3 font-body text-sm font-light leading-relaxed text-muted-foreground md:text-base">
                  {t("achievements.description")}
                </p>
              </div>
            </Reveal>

            <AchievementList
              categories={PASSPORT_ACHIEVEMENT_CATEGORIES}
              achievementGroups={achievementGroups}
              isVietnamese={isVietnamese}
              onShareAchievement={handleShareAchievement}
            />
          </div>
        </section>
      </main>

      <Footer />

      <SharePassportModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        stamps={stamps}
        locale={locale as Locale}
        userName={
          user?.displayName || (locale === "vi" ? "Nhà thám hiểm" : "Explorer")
        }
        rankTitle={rankTitle}
      />

      <ShareAchievementModal
        isOpen={shareUnlock !== null}
        onClose={() => setShareUnlock(null)}
        unlock={shareUnlock}
        locale={locale as Locale}
        userName={
          user?.displayName || (locale === "vi" ? "Nhà thám hiểm" : "Explorer")
        }
      />
    </div>
  );
}
