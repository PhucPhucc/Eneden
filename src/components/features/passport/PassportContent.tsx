"use client";

import { motion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Tabs } from "radix-ui";
import { useEffect, useMemo, useState } from "react";

import { JournalSiteShell } from "@/components/features/landing/journal-site-shell";
import { ShareDialog } from "@/components/features/share/ShareDialog";
import { useAuth } from "@/components/providers/auth-provider";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  DASHED_RULE,
  journalTab,
  PaperCard,
  revealUp,
  statTile,
  TapeCorners,
  tiltAt,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import {
  buildPassportDashboard,
  buildPassportShareSummary,
  parsePassportTab,
  PASSPORT_TABS,
  toPassportCatalog,
} from "@/lib/passport-dashboard";
import { usePassportCatalog } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { useUserStore, useUserStoreHydrated } from "@/store/userStore";
import type { AchievementDefinition } from "@/types/gamification";

import { AchievementShareDialog } from "./AchievementShareDialog";
import { AchievementsTab } from "./components/AchievementsTab";
import { PassportHero } from "./components/PassportHero";
import { PassportSyncCard } from "./components/PassportSyncCard";
import { SpeciesTab } from "./components/SpeciesTab";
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
    <JournalSiteShell>
      <section className="px-4 pb-12 sm:px-6 md:pb-16">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <PaperCard className="p-7 md:p-10">
            <TapeCorners />
            <PassportHero
              dashboard={dashboard}
              onShare={() => setIsShareOpen(true)}
            />
          </PaperCard>
          <PassportSyncCard />
        </div>
      </section>

      {!dashboard || dashboard.species.length === 0 ? (
        <section className="px-4 pb-20 sm:px-6">
          <PaperCard variant="dashed" className="mx-auto max-w-6xl">
            {dashboard ? (
              <CatalogFeedback variant="journal" />
            ) : (
              <CatalogFeedback
                variant="journal"
                loading={catalogQuery.isLoading || !hydrated}
                error={catalogQuery.error}
                onRetry={catalogQuery.error ? catalogQuery.refetch : undefined}
              />
            )}
          </PaperCard>
        </section>
      ) : (
        <>
          <section className="px-4 pb-6 sm:px-6">
            <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
              {stats.map((stat, index) => (
                <motion.li
                  key={stat.label}
                  {...revealUp({ index, y: 16 })}
                  className={cn(statTile(index), tiltAt(index))}
                >
                  <span className="text-xs font-semibold tracking-wide text-ink/70 uppercase">
                    {stat.label}
                  </span>
                  <span className="font-cute text-3xl leading-tight font-bold tabular-nums">
                    {t("stats.value", { value: stat.value, total: stat.total })}
                  </span>
                </motion.li>
              ))}
            </ul>
          </section>

          <Tabs.Root
            id="passport-tabs"
            value={tab}
            onValueChange={selectTab}
            className="scroll-mt-24 pb-20"
          >
            <div className={cn("border-b-2", DASHED_RULE)}>
              <Tabs.List
                aria-label={t("tabs.label")}
                className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 pt-3 pb-2 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden"
              >
                {PASSPORT_TABS.map((value) => (
                  <Tabs.Trigger
                    key={value}
                    value={value}
                    className={cn(journalTab(tab === value), "cursor-pointer")}
                  >
                    {t(`tabs.${value}`)}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
            </div>

            <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 md:pt-16">
              <Tabs.Content value="species" className="outline-none">
                <SpeciesTab dashboard={dashboard} locale={locale} />
              </Tabs.Content>
              <Tabs.Content value="visas" className="outline-none">
                <VisasTab dashboard={dashboard} locale={locale} />
              </Tabs.Content>
              <Tabs.Content value="achievements" className="outline-none">
                <AchievementsTab
                  dashboard={dashboard}
                  onShare={setShareDefinition}
                />
              </Tabs.Content>
            </div>
          </Tabs.Root>
        </>
      )}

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
    </JournalSiteShell>
  );
}
