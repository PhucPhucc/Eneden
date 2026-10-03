import {
  Gamepad2Icon,
  type LucideIcon,
  MapPinIcon,
  NotebookPenIcon,
  ScanSearchIcon,
  Share2Icon,
} from "lucide-react";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
import { journalChapterAnchor } from "@/lib/animal-journal";
import { cn } from "@/lib/utils";
import type { StampSlot as StampSlotId } from "@/types/gamification";

export const SLOT_ICONS: Record<StampSlotId, LucideIcon> = {
  discover: MapPinIcon,
  explore: ScanSearchIcon,
  journal: NotebookPenIcon,
  game: Gamepad2Icon,
  share: Share2Icon,
};

/** Where on the site each slot is earned. */
export function slotHref(slot: StampSlotId, slug: string, locale: Locale) {
  switch (slot) {
    case "discover":
      return `/${locale}/map`;
    case "game":
      return `/${locale}/animal/${slug}/game`;
    case "journal":
      return `/${locale}/animal/${slug}#${journalChapterAnchor("checklist")}`;
    case "explore":
    case "share":
      return `/${locale}/animal/${slug}`;
  }
}

export function StampSlot({
  slot,
  earned,
}: {
  slot: StampSlotId;
  earned: boolean;
}) {
  const t = useTranslations("passport.slots");
  const Icon = SLOT_ICONS[slot];

  return (
    <li className="flex min-w-0 flex-col items-center gap-1.5">
      <span
        role="img"
        aria-label={t(`${slot}.${earned ? "earned" : "pending"}`)}
        className={cn(
          "flex size-10 items-center justify-center rounded-full border-2 transition-colors",
          earned
            ? "-rotate-6 border-double border-accent bg-accent/15 text-accent"
            : "border-dashed border-border text-muted-foreground/50",
        )}
      >
        <Icon className="size-4" strokeWidth={1.8} aria-hidden />
      </span>
      <span
        aria-hidden
        className={cn(
          "w-full truncate text-center font-body text-[10px] font-medium uppercase tracking-wider",
          earned ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {t(`${slot}.label`)}
      </span>
    </li>
  );
}
