import { Share2Icon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import {
  Eyebrow,
  Handwritten,
  inkStamp,
  JournalHeading,
  ProgressBar,
  stampSlam,
  StickerButton,
} from "@/components/ui/journal";
import type { PassportDashboard } from "@/lib/passport-dashboard";
import { cn } from "@/lib/utils";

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
    <div className="flex flex-col items-start">
      <Eyebrow tone="primary">{t("eyebrow")}</Eyebrow>
      <JournalHeading level={1} size="hero" className="mt-2">
        {t("title")}
      </JournalHeading>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/70">
        {t("subtitle")}
      </p>

      {dashboard ? (
        <div className="mt-8 flex w-full flex-wrap items-center gap-6">
          {/* The page's one stamp moment: the rank lands like a visa stamp. */}
          <motion.p
            {...stampSlam(-6)}
            className={cn(inkStamp({ size: "lg" }), "border-stamp text-stamp")}
          >
            <span className="text-[0.65rem] font-semibold tracking-[0.2em]">
              {t("hero.rankLabel")}
            </span>
            <span className="font-display text-xl leading-tight font-bold normal-case">
              {t(`ranks.${dashboard.rank}`)}
            </span>
            <span className="text-xs font-bold tracking-[0.3em]">
              {t("hero.percent", { percent: percent })}
            </span>
          </motion.p>
          <div className="min-w-0 flex-1">
            <Handwritten className="font-bold">
              {t("hero.completion", { percent })}
            </Handwritten>
            <ProgressBar
              value={percent}
              max={100}
              label={t("hero.completionLabel")}
              className="mt-2 w-full max-w-sm"
            />
          </div>
        </div>
      ) : null}

      <StickerButton
        type="button"
        tone="accent"
        onClick={onShare}
        disabled={!dashboard}
        className="mt-8"
      >
        <Share2Icon className="size-4" aria-hidden />
        {t("hero.share")}
      </StickerButton>
    </div>
  );
}
