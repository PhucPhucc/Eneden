"use client";

import {
  AwardIcon,
  BadgeCheckIcon,
  LogOutIcon,
  Share2Icon,
  SparklesIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { Footer } from "@/components/features/landing/footer";
import { Nav } from "@/components/features/landing/nav";
import { useAuth } from "@/components/providers/auth-provider";
import {
  ECOSYSTEM_PLAYGROUND_STAMP,
  PERSONALITY_STAMP,
  STAMP_TEMPLATES,
} from "@/data/gamification";
import type { Locale } from "@/i18n/config";
import {
  getPassportAchievementGroups,
  getPassportStats,
  PASSPORT_ACHIEVEMENT_CATEGORIES,
} from "@/lib/passport-dashboard";
import { useUserStore } from "@/store/userStore";
import type {
  AchievementCategory,
  AchievementProgress,
  StampCategory,
  UserGamificationProgress,
} from "@/types/gamification";
import type { UnlockNotification } from "@/types/gamification";

import { ShareAchievementModal } from "./ShareAchievementModal";
import { SharePassportModal } from "./SharePassportModal";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

interface StampDisplay {
  title: string;
  description: string;
  category: StampCategory;
}

const STAMP_TEMPLATE_PREFIXES = [
  { prefix: "quiz_", template: STAMP_TEMPLATES.quiz },
  { prefix: "matching_", template: STAMP_TEMPLATES.matching },
  { prefix: "explore_", template: STAMP_TEMPLATES.explore },
  { prefix: "share_", template: STAMP_TEMPLATES.share },
  { prefix: "sponsor_", template: STAMP_TEMPLATES.sponsor },
] as const;

const categoryTone: Record<AchievementCategory, string> = {
  learning: "bg-accent/10 text-accent ring-accent/15",
  exploration: "bg-primary/10 text-primary ring-primary/15",
  conservation: "bg-destructive/10 text-destructive ring-destructive/15",
  community: "bg-secondary/40 text-secondary-foreground ring-secondary/50",
};

const rarityTone = {
  common: "border-border bg-muted text-muted-foreground",
  rare: "border-primary/25 bg-primary/10 text-primary",
  epic: "border-accent/35 bg-accent/15 text-accent",
} as const;

function Reveal({ children, className = "", delay = 0 }: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

const humanizeStampSubject = (value: string): string =>
  value.trim().replace(/[-_]+/g, " ").replace(/\s+/g, " ");

const resolveStampDisplay = (
  stampId: string,
  isVietnamese: boolean,
): StampDisplay => {
  if (stampId === PERSONALITY_STAMP.id) {
    return {
      title: isVietnamese
        ? PERSONALITY_STAMP.titleVi
        : PERSONALITY_STAMP.titleEn,
      description: isVietnamese
        ? PERSONALITY_STAMP.descriptionVi
        : PERSONALITY_STAMP.descriptionEn,
      category: PERSONALITY_STAMP.category,
    };
  }

  if (stampId === ECOSYSTEM_PLAYGROUND_STAMP.id) {
    return {
      title: isVietnamese
        ? ECOSYSTEM_PLAYGROUND_STAMP.titleVi
        : ECOSYSTEM_PLAYGROUND_STAMP.titleEn,
      description: isVietnamese
        ? ECOSYSTEM_PLAYGROUND_STAMP.descriptionVi
        : ECOSYSTEM_PLAYGROUND_STAMP.descriptionEn,
      category: ECOSYSTEM_PLAYGROUND_STAMP.category,
    };
  }

  const matchedTemplate = STAMP_TEMPLATE_PREFIXES.find(({ prefix }) =>
    stampId.startsWith(prefix),
  );

  if (!matchedTemplate) {
    return {
      title: stampId,
      description: "",
      category: "community",
    };
  }

  const subject = humanizeStampSubject(
    stampId.slice(matchedTemplate.prefix.length),
  );
  const fallbackSubject = isVietnamese ? "loai nay" : "this species";
  const template = matchedTemplate.template;
  const description = isVietnamese
    ? template.descriptionVi
    : template.descriptionEn;

  return {
    title: isVietnamese ? template.titleVi : template.titleEn,
    description: description.replaceAll("{animal}", subject || fallbackSubject),
    category: template.category,
  };
};

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <article className="rounded-2xl border border-border bg-card/85 p-5 ring-1 ring-white/5 backdrop-blur">
      <p className="font-body text-4xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      <p className="mt-2 font-body text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
    </article>
  );
}

function EmptyCard({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center font-body text-sm font-light leading-relaxed text-muted-foreground sm:col-span-2 lg:col-span-3">
      {text}
    </div>
  );
}

function AchievementRow({
  item,
  isVietnamese,
  onShare,
}: {
  item: AchievementProgress;
  isVietnamese: boolean;
  onShare?: (item: AchievementProgress) => void;
}) {
  const t = useTranslations("passport");
  const title = isVietnamese
    ? item.definition.titleVi
    : item.definition.titleEn;
  const description = isVietnamese
    ? item.definition.descriptionVi
    : item.definition.descriptionEn;
  const progressValue = Math.min(item.current, item.target);

  return (
    <article className="rounded-2xl border border-border bg-background/75 p-4 ring-1 ring-white/5">
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl ${
            item.unlocked
              ? "bg-accent/15 text-accent"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <AwardIcon size={18} strokeWidth={1.8} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-body text-sm font-medium text-foreground">
              {title}
            </h4>
            <span
              className={`rounded-full border px-2 py-0.5 font-body text-[11px] font-medium ${rarityTone[item.definition.rarity]}`}
            >
              {t(`rarity.${item.definition.rarity}`)}
            </span>
            {item.unlocked ? (
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-accent/20 bg-accent/10 px-2 py-0.5 font-body text-[11px] font-medium text-accent">
                  {t("achievements.unlocked")}
                </span>
                {onShare && (
                  <button
                    type="button"
                    onClick={() => onShare(item)}
                    className="inline-flex items-center justify-center rounded-full bg-accent/10 border border-accent/20 p-1 text-accent hover:bg-accent/20 transition-colors cursor-pointer"
                    title={t("share")}
                  >
                    <Share2Icon size={11} strokeWidth={1.8} />
                  </button>
                )}
              </div>
            ) : null}
          </div>
          <p className="mt-2 font-body text-sm font-light leading-relaxed text-muted-foreground">
            {description}
          </p>
          <progress
            aria-label={t("achievements.progressLabel", { title })}
            className="mt-4 h-2 w-full overflow-hidden rounded-full accent-primary [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary"
            value={progressValue}
            max={item.target}
          />
          <p className="mt-2 font-body text-xs text-muted-foreground">
            {t("achievements.progressCount", {
              current: item.current,
              target: item.target,
            })}
          </p>
        </div>
      </div>
    </article>
  );
}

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
            <Reveal className="rounded-3xl border border-border bg-card/70 p-7 ring-1 ring-white/5 backdrop-blur-xl md:p-10">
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

            <Reveal delay={0.08}>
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

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stamps.length === 0 ? (
                <EmptyCard text={t("stamps.empty")} />
              ) : (
                stamps.map((stampId, index) => {
                  const stamp = resolveStampDisplay(stampId, isVietnamese);

                  return (
                    <Reveal key={stampId} delay={index * 0.03}>
                      <article className="h-full rounded-2xl border border-border bg-card/80 p-5 ring-1 ring-white/5 backdrop-blur transition-colors hover:border-accent/30">
                        <div className="flex items-start justify-between gap-4">
                          <div
                            className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ${categoryTone[stamp.category]}`}
                          >
                            <BadgeCheckIcon
                              size={18}
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                          </div>
                          <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 font-body text-[11px] font-medium text-muted-foreground">
                            {t(`categories.${stamp.category}`)}
                          </span>
                        </div>
                        <h3 className="mt-5 font-body text-base font-medium text-foreground">
                          {stamp.title}
                        </h3>
                        {stamp.description ? (
                          <p className="mt-2 font-body text-sm font-light leading-relaxed text-muted-foreground">
                            {stamp.description}
                          </p>
                        ) : null}
                        <p className="mt-4 break-words font-mono text-xs text-muted-foreground/80">
                          {stampId}
                        </p>
                      </article>
                    </Reveal>
                  );
                })
              )}
            </div>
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

            <div className="mt-8 grid gap-5 lg:grid-cols-2">
              {PASSPORT_ACHIEVEMENT_CATEGORIES.map((category, index) => (
                <Reveal key={category} delay={index * 0.04}>
                  <article className="h-full rounded-3xl border border-border bg-card/80 p-5 ring-1 ring-white/5 backdrop-blur md:p-6">
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="font-display text-2xl text-foreground">
                        {t(`categories.${category}`)}
                      </h3>
                      <span
                        className={`rounded-full px-3 py-1 font-body text-xs font-medium ring-1 ${categoryTone[category]}`}
                      >
                        {
                          achievementGroups[category].filter(
                            (item) => item.unlocked,
                          ).length
                        }
                        /{achievementGroups[category].length}
                      </span>
                    </div>
                    <div className="mt-5 space-y-3">
                      {achievementGroups[category].map((item) => (
                        <AchievementRow
                          key={item.definition.id}
                          item={item}
                          isVietnamese={isVietnamese}
                          onShare={handleShareAchievement}
                        />
                      ))}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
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
