import { Share2Icon, SparklesIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import type { PassportDashboard } from "@/lib/passport-dashboard";
import { cn } from "@/lib/utils";

import { PROGRESS_BAR_CLASS } from "./SpeciesPageCard";

export function PassportHero({
  dashboard,
  onShare,
}: {
  dashboard: PassportDashboard | undefined;
  onShare: () => void;
}) {
  const t = useTranslations("passport");
  const percent = dashboard?.totals.percent ?? 0;

  return (
    <div className="flex max-w-3xl flex-col items-start">
      <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-1.5 font-body text-xs font-medium uppercase tracking-[0.16em] text-accent">
        <SparklesIcon size={14} strokeWidth={1.8} aria-hidden="true" />
        {t("eyebrow")}
      </span>
      <h1 className="mt-6 font-display text-4xl leading-tight tracking-tight text-foreground md:text-6xl">
        {t("title")}
      </h1>
      <p className="mt-5 max-w-2xl font-body text-base font-light leading-relaxed text-muted-foreground md:text-lg">
        {t("subtitle")}
      </p>

      {dashboard ? (
        <div className="mt-8 w-full max-w-xl">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-body text-sm text-muted-foreground">
              {t("hero.rankLabel")}
              {": "}
              <span className="font-display text-xl text-accent">
                {t(`ranks.${dashboard.rank}`)}
              </span>
            </p>
            <p className="font-body text-sm font-medium text-foreground tabular-nums">
              {t("hero.completion", { percent })}
            </p>
          </div>
          <progress
            aria-label={t("hero.completionLabel")}
            className={cn(PROGRESS_BAR_CLASS, "mt-3 h-2.5")}
            value={percent}
            max={100}
          />
        </div>
      ) : null}

      <button
        type="button"
        onClick={onShare}
        disabled={!dashboard}
        className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-body text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/85 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Share2Icon size={16} strokeWidth={1.8} aria-hidden="true" />
        {t("hero.share")}
      </button>
    </div>
  );
}
