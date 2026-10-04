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

/** One passport stamp: an inked rubber stamp once earned, a pencil ring before. */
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
          "flex size-11 items-center justify-center rounded-full",
          earned
            ? "-rotate-12 border-4 border-double border-stamp text-stamp"
            : "border-2 border-dashed border-paper-edge text-ink/40",
        )}
      >
        <Icon className="size-4" strokeWidth={2.2} aria-hidden />
      </span>
      <span
        aria-hidden
        className={cn(
          "font-cute w-full truncate text-center text-[11px] font-semibold",
          earned ? "text-ink" : "text-ink/70",
        )}
      >
        {t(`${slot}.label`)}
      </span>
    </li>
  );
}
