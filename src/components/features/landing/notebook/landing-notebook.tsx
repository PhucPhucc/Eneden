"use client";

import {
  ArrowUpRight,
  type LucideIcon,
  MapIcon,
  Newspaper,
  ShoppingBag,
  Stamp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import {
  Eyebrow,
  fadeInUp,
  Handwritten,
  IconBadge,
  JournalHeading,
  paperCard,
  revealUp,
  RubberStamp,
  StickerButton,
  STICKY_NOTE,
  Tape,
  tiltAt,
} from "@/components/ui/journal";
import { PLEDGE_IDS, type PledgeId } from "@/data/gamification";
import { hasProgressEvent, progressKeys } from "@/lib/gamification";
import { cn } from "@/lib/utils";
import { useUserStore, useUserStoreHydrated } from "@/store/userStore";

import { PledgeCard } from "./pledge-card";

const DOORS: {
  key: "map" | "news" | "shop" | "about";
  path: string;
  icon: LucideIcon;
}[] = [
  { key: "map", path: "map", icon: MapIcon },
  { key: "news", path: "news", icon: Newspaper },
  { key: "shop", path: "shop", icon: ShoppingBag },
  { key: "about", path: "about-us", icon: Users },
];

function PassportNote({ kept }: { kept: number }) {
  const t = useTranslations("landing.notebook.passport");
  const locale = useLocale();

  return (
    <motion.div
      {...fadeInUp}
      className={cn(
        STICKY_NOTE,
        "mx-auto mt-16 flex max-w-2xl -rotate-1 flex-col items-center gap-5 sm:flex-row",
      )}
    >
      <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-2" />
      <RubberStamp size="lg" className="font-display text-2xl font-bold">
        {kept}/{PLEDGE_IDS.length}
      </RubberStamp>
      <div className="flex-1 text-center sm:text-left">
        <JournalHeading level={3} size="small">
          {t("title")}
        </JournalHeading>
        <p className="mt-1 text-sm leading-relaxed text-ink/80">
          {kept > 0
            ? t("progress", { count: kept, total: PLEDGE_IDS.length })
            : t("empty")}
        </p>
      </div>
      <StickerButton tone="primary" asChild>
        <Link href={`/${locale}/passport`}>
          <Stamp className="size-4" aria-hidden />
          {t("cta")}
        </Link>
      </StickerButton>
    </motion.div>
  );
}

function Doors() {
  const t = useTranslations("landing.notebook.doors");
  const locale = useLocale();

  return (
    <div className="mt-20">
      <Eyebrow tone="muted" className="text-center">
        {t("title")}
      </Eyebrow>
      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {DOORS.map(({ key, path, icon }, index) => (
          <motion.li key={key} {...revealUp({ index })}>
            <Link
              href={`/${locale}/${path}`}
              className={cn(
                paperCard({ radius: "2xl", shadow: "md" }),
                "group flex h-full items-start gap-4 p-5 transition-transform hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                tiltAt(index),
              )}
            >
              <Tape size="sm" className="-top-2.5 left-6 -rotate-6" />
              <IconBadge icon={icon} size="sm" tone="paper" />
              <span className="flex-1">
                <span className="flex items-center gap-1 font-display text-xl leading-tight font-bold">
                  {t(`${key}.title`)}
                  <ArrowUpRight
                    className="size-4 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden
                  />
                </span>
                <Handwritten size="sm" tone="muted" className="mt-1">
                  {t(`${key}.body`)}
                </Handwritten>
              </span>
            </Link>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The kraft page the landing story closes on: it scrolls up over the 3D
 * scene like a notebook opening, offers three small promises that go into
 * the Passport, and leads on to the journal pages.
 */
export function LandingNotebook() {
  const t = useTranslations("landing.notebook");
  const hydrated = useUserStoreHydrated();
  const events = useUserStore((state) => state.events);
  const makePledge = useUserStore((state) => state.makePledge);
  const [justPromised, setJustPromised] = useState<ReadonlySet<PledgeId>>(
    () => new Set(),
  );

  // Before the store hydrates, show every promise as open rather than flash
  // a stamp from the server render.
  const isPromised = (pledge: PledgeId) =>
    hydrated && hasProgressEvent(events, () => progressKeys.pledge(pledge));
  const kept = PLEDGE_IDS.filter(isPromised).length;

  const promise = (pledge: PledgeId) => {
    makePledge(pledge);
    setJustPromised((current) => new Set(current).add(pledge));
  };

  return (
    <section
      id="notebook"
      aria-labelledby="notebook-title"
      className="relative scroll-mt-24"
    >
      {/* Perforated edge, as if the page was torn from a notebook. */}
      <div
        aria-hidden
        className="absolute inset-x-0 -top-3 h-3 bg-[radial-gradient(circle_at_8px_0,transparent_6px,var(--paper)_6.5px)] bg-size-[16px_12px]"
      />
      <div className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 md:pt-28">
        <motion.div {...fadeInUp} className="max-w-2xl">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <JournalHeading id="notebook-title" className="mt-2">
            {t("title")}
          </JournalHeading>
          <Handwritten size="lg" tone="muted" className="mt-4">
            {t("body")}
          </Handwritten>
        </motion.div>

        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {PLEDGE_IDS.map((pledge, index) => (
            <motion.li key={pledge} {...revealUp({ index })}>
              <PledgeCard
                pledge={pledge}
                promised={isPromised(pledge)}
                justPromised={justPromised.has(pledge)}
                onPromise={() => promise(pledge)}
              />
            </motion.li>
          ))}
        </ul>

        <PassportNote kept={kept} />
        <Doors />
      </div>
    </section>
  );
}
