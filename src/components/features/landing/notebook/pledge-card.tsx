"use client";

import {
  Ban,
  Check,
  Footprints,
  type LucideIcon,
  Megaphone,
} from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import {
  IconBadge,
  JournalHeading,
  PaperCard,
  RubberStamp,
  stampSlam,
  StickerButton,
  TapeCorners,
} from "@/components/ui/journal";
import type { PledgeId } from "@/data/gamification";

const PLEDGE_ICONS: Record<PledgeId, LucideIcon> = {
  "no-wildlife-products": Ban,
  "report-wildlife-crime": Megaphone,
  "responsible-travel": Footprints,
};

const STAMP_TILT = -12;

/**
 * One small promise. Keeping it stamps the card; the slam only plays for a
 * promise made just now, not for ones remembered from an earlier visit.
 */
export function PledgeCard({
  pledge,
  promised,
  justPromised,
  onPromise,
}: {
  pledge: PledgeId;
  promised: boolean;
  justPromised: boolean;
  onPromise: () => void;
}) {
  const t = useTranslations("landing");
  const stamp = (
    <RubberStamp
      size="lg"
      className="bg-paper-card/85 font-cute text-xs font-bold uppercase"
    >
      {t("notebook.stamp")}
    </RubberStamp>
  );

  return (
    <PaperCard shadow="md" className="flex h-full flex-col gap-4 p-6">
      <TapeCorners size="sm" />
      <IconBadge icon={PLEDGE_ICONS[pledge]} tilt shadow="sm" />
      <JournalHeading level={3} size="small">
        {t(`pledges.${pledge}.title`)}
      </JournalHeading>
      <p className="flex-1 text-sm leading-relaxed text-pretty text-ink/80">
        {t(`pledges.${pledge}.body`)}
      </p>
      <StickerButton
        tone={promised ? "paper" : "accent"}
        disabled={promised}
        aria-pressed={promised}
        onClick={onPromise}
        className="self-start"
      >
        {promised ? <Check className="size-4" aria-hidden /> : null}
        {promised ? t("notebook.promised") : t("notebook.promise")}
      </StickerButton>
      {promised ? (
        justPromised ? (
          <motion.span
            aria-hidden
            className="absolute -right-3 -bottom-4"
            {...stampSlam(STAMP_TILT)}
          >
            {stamp}
          </motion.span>
        ) : (
          <span aria-hidden className="absolute -right-3 -bottom-4 -rotate-12">
            {stamp}
          </span>
        )
      ) : null}
    </PaperCard>
  );
}
