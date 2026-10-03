"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Tabs } from "radix-ui";
import { useEffect, useMemo, useState } from "react";

import { Footer } from "@/components/features/landing/footer";
import { Nav } from "@/components/features/landing/nav";
import { ShareDialog } from "@/components/features/share/ShareDialog";
import { useAuth } from "@/components/providers/auth-provider";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import type { Locale } from "@/i18n/config";
import {
  buildPassportDashboard,
  buildPassportShareSummary,
  parsePassportTab,
  PASSPORT_TABS,
  toPassportCatalog,
} from "@/lib/passport-dashboard";
import { usePassportCatalog } from "@/lib/queries";
import { useUserStore, useUserStoreHydrated } from "@/store/userStore";
import type { AchievementDefinition } from "@/types/gamification";

import { AchievementShareDialog } from "./AchievementShareDialog";
import { AchievementsTab } from "./components/AchievementsTab";
import { PassportHero } from "./components/PassportHero";
import { PassportSyncCard } from "./components/PassportSyncCard";
import { Reveal } from "./components/Reveal";
import { SpeciesTab } from "./components/SpeciesTab";
import { StatCard } from "./components/StatCard";
import { VisasTab } from "./components/VisasTab";
import { PassportCard } from "./PassportCard";

export function PassportContent() {
  const t = useTranslations("passport");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = parsePassportTab(searchParams.get("tab"));
  const { user } = useAuth();
  const catalogQuery = usePassportCatalog();
  // Progress is read from localStorage; render it only once that has loaded.
  const hydrated = useUserStoreHydrated();
  const events = useUserStore((state) => state.events);
  const claimMilestones = useUserStore((state) => state.claimMilestones);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareDefinition, setShareDefinition] =
    useState<AchievementDefinition | null>(null);

  const catalog = useMemo(
    () =>
      catalogQuery.data &&
      toPassportCatalog(
        catalogQuery.data.animals,
        catalogQuery.data.regions,
        catalogQuery.data.parks,
      ),
    [catalogQuery.data],
  );
  const dashboard = useMemo(
    () =>
      catalog && hydrated ? buildPassportDashboard(events, catalog) : undefined,
    [catalog, events, hydrated],
  );
  const pendingMilestones = dashboard?.pendingMilestones;

  // Catalog milestones can only be checked here; record them so they toast
  // once and stay unlocked if the catalog later grows.
  useEffect(() => {
    if (pendingMilestones?.length) claimMilestones(pendingMilestones);
  }, [pendingMilestones, claimMilestones]);

  // Unlock toasts link to #passport-tabs, which only renders once the
  // catalog has loaded, so the browser cannot scroll there by itself.
  const tabsReady = !!dashboard;
  useEffect(() => {
    if (tabsReady && window.location.hash === "#passport-tabs") {
      document.getElementById("passport-tabs")?.scrollIntoView();
    }
  }, [tabsReady]);

  const userName = user?.displayName || t("hero.explorerFallback");

  const selectTab = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", parsePassportTab(value));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const stats = dashboard
    ? [
        {
          label: t("stats.species"),
          value: dashboard.stats.speciesRevealed,
          total: dashboard.stats.speciesTotal,
        },
        {
          label: t("stats.stamps"),
          value: dashboard.stats.stamps,
          total: dashboard.stats.stampsTotal,
        },
        {
          label: t("stats.visas"),
          value: dashboard.stats.visas,
          total: dashboard.stats.visasTotal,
        },
        {
          label: t("stats.achievements"),
          value: dashboard.stats.achievements,
          total: dashboard.stats.achievementsTotal,
        },
      ]
    : [];

  return (
    <div className="dark min-h-[100dvh] bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="fog-layer" />
      </div>
      <Nav />

      <main className="relative z-10 overflow-hidden pt-28 md:pt-32">
        <div className="absolute inset-x-0 top-0 -z-10 h-96 bg-[var(--gradient-hero)] opacity-30 blur-3xl" />

        <section className="px-4 pb-12 sm:px-6 md:px-8 md:pb-16">
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.35fr_0.65fr]">
            <Reveal
              instant
              className="rounded-3xl border border-border bg-card/70 p-7 ring-1 ring-white/5 backdrop-blur-xl md:p-10"
            >
              <PassportHero
                dashboard={dashboard}
                onShare={() => setIsShareOpen(true)}
              />
            </Reveal>
            <Reveal instant>
              <PassportSyncCard />
            </Reveal>
          </div>
        </section>

        {!dashboard ? (
          <section className="px-4 pb-16 sm:px-6 md:px-8">
            <div className="mx-auto max-w-6xl rounded-3xl border border-border bg-card/60">
              <CatalogFeedback
                loading={catalogQuery.isLoading || !hydrated}
                error={catalogQuery.error}
                onRetry={catalogQuery.error ? catalogQuery.refetch : undefined}
              />
            </div>
          </section>
        ) : dashboard.species.length === 0 ? (
          <section className="px-4 pb-16 sm:px-6 md:px-8">
            <div className="mx-auto max-w-6xl rounded-3xl border border-border bg-card/60">
              <CatalogFeedback />
            </div>
          </section>
        ) : (
          <>
            <section className="px-4 pb-12 sm:px-6 md:px-8">
              <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
                {stats.map((stat, index) => (
                  <li key={stat.label}>
                    <Reveal delay={index * 0.05}>
                      <StatCard
                        label={stat.label}
                        value={t("stats.value", {
                          value: stat.value,
                          total: stat.total,
                        })}
                      />
                    </Reveal>
                  </li>
                ))}
              </ul>
            </section>

            <Tabs.Root
              id="passport-tabs"
              value={tab}
              onValueChange={selectTab}
              className="scroll-mt-28 border-t border-border px-4 py-12 sm:px-6 md:px-8 md:py-16"
            >
              <div className="mx-auto max-w-6xl">
                <Tabs.List
                  aria-label={t("tabs.label")}
                  className="flex gap-1 overflow-x-auto rounded-full border border-border bg-card/70 p-1 sm:inline-flex"
                >
                  {PASSPORT_TABS.map((value) => (
                    <Tabs.Trigger
                      key={value}
                      value={value}
                      className="min-h-10 flex-1 cursor-pointer whitespace-nowrap rounded-full px-4 font-body text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-accent data-[state=active]:text-accent-foreground sm:flex-none"
                    >
                      {t(`tabs.${value}`)}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>

                <Tabs.Content value="species" className="mt-10 outline-none">
                  <SpeciesTab dashboard={dashboard} locale={locale} />
                </Tabs.Content>
                <Tabs.Content value="visas" className="mt-10 outline-none">
                  <VisasTab dashboard={dashboard} locale={locale} />
                </Tabs.Content>
                <Tabs.Content
                  value="achievements"
                  className="mt-10 outline-none"
                >
                  <AchievementsTab
                    dashboard={dashboard}
                    onShare={setShareDefinition}
                  />
                </Tabs.Content>
              </div>
            </Tabs.Root>
          </>
        )}
      </main>

      <Footer />

      {isShareOpen && dashboard ? (
        <ShareDialog
          open
          onOpenChange={setIsShareOpen}
          title={t("share.title")}
          hint={t("share.hint")}
          payload={{
            url: `${window.location.origin}/${locale}/passport`,
            title: t("meta.title"),
            text: t("share.text", {
              percent: dashboard.totals.percent,
              rank: t(`ranks.${dashboard.rank}`),
            }),
          }}
          downloadName="eneden-passport"
          card={
            <PassportCard
              summary={buildPassportShareSummary(dashboard)}
              userName={userName}
            />
          }
        />
      ) : null}

      {shareDefinition ? (
        <AchievementShareDialog
          definition={shareDefinition}
          onClose={() => setShareDefinition(null)}
        />
      ) : null}
    </div>
  );
}
