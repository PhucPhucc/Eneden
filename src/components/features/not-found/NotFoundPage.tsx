"use client";

import { JournalPage } from "@/components/ui/journal";

import { NotFoundCard } from "./NotFoundCard";

/** Localized 404: the card alone, centred on kraft paper, no site chrome. */
export function NotFoundPage() {
  return (
    <JournalPage className="flex items-center justify-center px-4 py-12">
      <NotFoundCard />
    </JournalPage>
  );
}
