"use client";

import { LightbulbIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Locale } from "@/i18n/config";
import type { GameFact } from "@/types/game";

/** Shows the consequence of a decision followed by the science behind it. */
export function FactDialog({
  fact,
  headline,
  locale,
  onClose,
  children,
}: {
  fact: GameFact | null;
  headline?: string;
  /** Extra context, e.g. a season summary, shown before the fact. */
  children?: ReactNode;
  locale: Locale;
  onClose: () => void;
}) {
  const t = useTranslations("game.strategy");
  return (
    <Dialog open={!!fact} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-amber-300 text-emerald-950">
            <LightbulbIcon aria-hidden className="size-5" />
          </span>
          <DialogTitle className="pr-8 font-display text-xl">
            {headline ?? t("factTitle")}
          </DialogTitle>
        </div>
        {children}
        {fact && (
          <>
            {headline && (
              <p className="text-sm font-semibold text-emerald-800 dark:text-amber-300">
                {t("factTitle")}
              </p>
            )}
            <DialogDescription className="text-base leading-relaxed text-foreground">
              {locale === "vi" ? fact.textVi : fact.textEn}
            </DialogDescription>
            <a
              href={fact.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t("source")}
            </a>
          </>
        )}
        <Button className="mt-2 min-h-11" onClick={onClose}>
          {t("continue")}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
