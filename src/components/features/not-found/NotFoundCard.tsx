"use client";

import { BookOpen, House, MapIcon, PawPrint } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import {
  Eyebrow,
  Handwritten,
  JournalHeading,
  PaperCard,
  RubberStamp,
  stampSlam,
  stickerButton,
  TapeCorners,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";

const STATUS_CODE = 404;

/** Where a lost visitor can go next; `href` is relative to the locale root. */
const TRAILS = [
  { key: "home", href: "", icon: House, tone: "primary" },
  { key: "map", href: "map", icon: MapIcon, tone: "paper" },
  { key: "library", href: "animal", icon: PawPrint, tone: "paper" },
  { key: "soTay", href: "so-tay", icon: BookOpen, tone: "accent" },
] as const;

/**
 * The lost field-journal page: a 404 stamp, the dizzy Eneden deer and the
 * main trails back into the site. Needs only the next-intl provider.
 */
export function NotFoundCard() {
  const t = useTranslations("notFound");
  const locale = useLocale();

  return (
    <PaperCard className="mx-auto w-full max-w-2xl px-5 pt-10 pb-8 sm:px-10">
      <TapeCorners />

      <div className="flex items-center justify-center gap-4 sm:gap-10">
        {/* Dizzy cell (row 3, column 2) of the 3x3 reactions sheet. */}
        <motion.span
          aria-hidden
          className="block size-28 shrink-0 bg-[url(/mascots/eneden-deer-reactions.webp)] bg-size-[300%_300%] bg-position-[50%_100%] bg-no-repeat sm:size-44"
          animate={{ y: [0, -6, 0], rotate: [-2, 2, -2] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div {...stampSlam(-8)}>
          <RubberStamp className="relative size-28 gap-1 border-[6px] sm:size-36">
            <span className="font-display text-4xl leading-none font-bold sm:text-5xl">
              {STATUS_CODE}
            </span>
            <span className="font-cute text-[0.65rem] font-semibold tracking-wide uppercase">
              {t("stampLabel")}
            </span>
            {/* Red strike across the ring, drawn once the stamp lands: "invalid". */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rotate-45"
            >
              <motion.span
                className="block size-full origin-left rounded-full bg-stamp/85"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.35, duration: 0.3, ease: "easeOut" }}
              />
            </span>
          </RubberStamp>
        </motion.div>
      </div>

      <div className="mt-8 text-center">
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <JournalHeading level={1} className="mt-2 text-balance">
          {t("title")}
        </JournalHeading>
        <Handwritten size="lg" tone="muted" className="mx-auto mt-4 max-w-lg">
          {t("body")}
        </Handwritten>
      </div>

      <nav aria-label={t("suggestions")} className="mt-10">
        <Handwritten size="sm" tone="muted" className="text-center">
          {t("suggestions")}
        </Handwritten>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {TRAILS.map(({ key, href, icon: Icon, tone }) => (
            <li key={key}>
              <Link
                href={`/${locale}${href ? `/${href}` : ""}`}
                className={cn(stickerButton({ tone }), "w-full")}
              >
                <Icon className="size-4" aria-hidden />
                {t(key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </PaperCard>
  );
}
