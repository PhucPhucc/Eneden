"use client";

import { Share2, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { ShareDialog } from "@/components/features/share/ShareDialog";
import { ShareCardFrame, StickerButton } from "@/components/ui/journal";
import { NOTEBOOK, PHOTO_TIERS } from "@/data/so-tay/notebook";
import { spriteUrl } from "@/data/so-tay/sprites";
import { trackFeature } from "@/lib/analytics-client";
import { metCount, photoState } from "@/lib/so-tay-notebook";
import { reachedEndings } from "@/lib/so-tay-settings";
import { siteUrl } from "@/lib/social-share";
import type { ChapterProgress } from "@/types/so-tay";

const SPECIES = NOTEBOOK.filter(({ species }) => species);

/** Photos taken, out of the slots chapter 1 has (not "later" ones). */
function photoCount(progress: ChapterProgress) {
  let taken = 0;
  let total = 0;
  for (const page of SPECIES) {
    for (const tier of PHOTO_TIERS) {
      const state = photoState(page, tier, progress);
      if (state !== "later") total += 1;
      if (state === "taken") taken += 1;
    }
  }
  return { taken, total };
}

/** The end of chapter 1: the ending reached, then the menu or a last walk. */
export function ChapterEndCard({
  progress,
  onStay,
  onMenu,
}: {
  progress: ChapterProgress;
  onStay: () => void;
  onMenu: () => void;
}) {
  const t = useTranslations("soTay");
  const locale = useLocale();
  const [sharing, setSharing] = useState(false);
  const [ending] = reachedEndings(progress);
  const url = `${siteUrl()}/${locale}/so-tay`;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="so-tay-chapter-end"
      className="absolute inset-0 z-30 grid place-items-center overflow-y-auto bg-ink/55 p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 16, rotate: -1 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        className="grid w-full max-w-md gap-4 rounded-3xl border-2 border-ink bg-paper-card p-6 text-center text-ink shadow-[6px_6px_0_var(--ink)]"
      >
        <p className="font-cute text-xs font-bold tracking-wide text-ink/60 uppercase">
          {t("menu.chapter")}
        </p>
        <h2 id="so-tay-chapter-end" className="font-display text-3xl font-bold">
          {t("chapterEnd.title")}
        </h2>
        {ending ? (
          <div className="grid gap-1 rounded-2xl border-2 border-ink bg-paper p-4">
            <p className="flex items-center justify-center gap-2 font-cute font-bold">
              <Trophy className="size-4 text-primary" aria-hidden />
              {t(`endings.list.${ending}.title`)}
            </p>
            <p className="text-sm text-ink/80">
              {t(`endings.list.${ending}.body`)}
            </p>
          </div>
        ) : null}
        <p className="text-sm text-ink/75">{t("chapterEnd.replay")}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <StickerButton tone="primary" onClick={onMenu} autoFocus>
            {t("menu.toMenu")}
          </StickerButton>
          <StickerButton onClick={() => setSharing(true)}>
            <Share2 className="size-4" aria-hidden />
            {t("chapterEnd.share")}
          </StickerButton>
          <StickerButton onClick={onStay}>{t("chapterEnd.stay")}</StickerButton>
        </div>
      </motion.div>
      {sharing ? (
        <ShareDialog
          open
          onOpenChange={(open) => !open && setSharing(false)}
          payload={{
            url,
            title: t("shareCard.title"),
            text: t("shareCard.text"),
          }}
          title={t("shareCard.dialogTitle")}
          hint={t("shareCard.dialogHint")}
          downloadName="eneden-so-tay-chuong-1"
          onShared={() => trackFeature("soTay", "share", "c1")}
          card={
            <ChapterShareCard
              progress={progress}
              displayUrl={url.replace(/^https?:\/\//, "")}
            />
          }
        />
      ) : null}
    </div>
  );
}

/** 9:16 card for Stories: the dancing pair, the ending and the notebook. */
function ChapterShareCard({
  progress,
  displayUrl,
}: {
  progress: ChapterProgress;
  displayUrl: string;
}) {
  const t = useTranslations("soTay");
  const [ending] = reachedEndings(progress);
  const photos = photoCount(progress);
  return (
    <ShareCardFrame brand={t("shareCard.brand")}>
      {/* The card is exported outside the game, so it uses site fonts. */}
      <p className="mt-2 text-center font-cute text-base font-bold text-ink/70">
        {t("menu.chapter")}
      </p>
      <div className="relative mx-auto mt-3 grid w-[88%] -rotate-1 place-items-center rounded-xl border-2 border-ink bg-paper-card p-3 shadow-[4px_4px_0_var(--ink)]">
        <div className="flex items-end justify-center">
          {/* The pair facing each other, as they dance in the game. */}
          <img
            src={spriteUrl("seu-dau-do_mua-2")}
            alt=""
            className="h-40 w-auto"
          />
          <img
            src={spriteUrl("seu-dau-do_mua-4")}
            alt=""
            className="-ml-6 h-40 w-auto -scale-x-100"
          />
        </div>
        <p className="text-center font-cute text-sm font-bold text-ink/75">
          {t("shareCard.companion")}
        </p>
      </div>
      {ending ? (
        <p className="mt-4 text-center font-display text-2xl leading-tight font-bold">
          {t(`endings.list.${ending}.title`)}
        </p>
      ) : null}
      <p className="mt-2 text-center font-cute text-sm font-bold text-ink/75">
        {t("shareCard.stats", {
          met: metCount(progress),
          species: SPECIES.length,
          taken: photos.taken,
          photos: photos.total,
        })}
      </p>
      <p className="mt-auto text-center text-sm font-bold text-primary">
        {t("shareCard.cta")}
      </p>
      <p className="text-center text-xs text-ink/60">{displayUrl}</p>
    </ShareCardFrame>
  );
}
