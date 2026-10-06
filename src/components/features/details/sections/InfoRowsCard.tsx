"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";

import {
  DASHED_RULE,
  JournalHeading,
  PaperCard,
  revealUp,
  TapeCorners,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { localized } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { AnimalInfoRow } from "@/types/animal";

interface InfoRowsCardProps {
  title: string;
  icon: LucideIcon;
  rows: AnimalInfoRow[];
  locale: Locale;
  index?: number;
  className?: string;
}

/** A taped paper card listing bilingual label → value rows. */
export function InfoRowsCard({
  title,
  icon: Icon,
  rows,
  locale,
  index = 0,
  className,
}: InfoRowsCardProps) {
  if (!rows.length) return null;
  return (
    <motion.div
      {...revealUp({ index, y: 20, amount: 0.2 })}
      className={className}
    >
      <PaperCard shadow="md" className="h-full p-5 sm:p-6">
        <TapeCorners size="sm" />
        <JournalHeading
          level={3}
          size="small"
          className="flex items-center gap-2"
        >
          <Icon className="size-5 shrink-0 text-primary" aria-hidden />
          {title}
        </JournalHeading>
        <dl className="mt-4">
          {rows.map((row, rowIndex) => (
            <div
              key={`${row.labelVi}-${rowIndex}`}
              className={cn(
                "grid gap-1 py-3 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:gap-4",
                rowIndex > 0 && cn("border-t-2", DASHED_RULE),
              )}
            >
              <dt className="font-cute text-lg leading-snug font-bold text-primary">
                {localized(locale, row.labelVi, row.labelEn)}
              </dt>
              <dd className="leading-relaxed text-ink/85">
                {localized(locale, row.valueVi, row.valueEn)}
              </dd>
            </div>
          ))}
        </dl>
      </PaperCard>
    </motion.div>
  );
}
