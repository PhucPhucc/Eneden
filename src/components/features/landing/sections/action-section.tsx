"use client";

import {
  ArrowUpRight,
  HeartHandshake,
  type LucideIcon,
  Sparkles,
  Stamp,
} from "lucide-react";
import { motion, type MotionValue, useTransform } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { useVisitorCount } from "@/components/providers/visitor-count-provider";

import { PinnedSection } from "./pinned-section";
import { CountUp, Eyebrow, Magnetic } from "./shared";

const ACTIONS: {
  key: "sponsor" | "passport" | "play";
  href: (locale: string) => string;
  icon: LucideIcon;
  accent: string;
}[] = [
  {
    key: "sponsor",
    href: () => "#species-library",
    icon: HeartHandshake,
    accent: "from-rose-400/30 text-rose-200",
  },
  {
    key: "passport",
    href: (locale) => `/${locale}/passport`,
    icon: Stamp,
    accent: "from-amber-300/30 text-amber-200",
  },
  {
    key: "play",
    href: (locale) => `/${locale}/quiz-personality`,
    icon: Sparkles,
    accent: "from-teal-300/30 text-teal-200",
  },
];

function ActionCard({
  action,
  index,
  progress,
}: {
  action: (typeof ACTIONS)[number];
  index: number;
  progress: MotionValue<number>;
}) {
  const t = useTranslations("landing.action");
  const locale = useLocale();
  const start = 0.58 + index * 0.05;
  const opacity = useTransform(progress, [start, start + 0.08], [0, 1]);
  const y = useTransform(progress, [start, start + 0.08], [40, 0]);
  const Icon = action.icon;
  const href = action.href(locale);
  const className = `group flex h-full items-start gap-3 rounded-2xl border border-white/15 bg-gradient-to-br ${action.accent} to-white/[0.03] p-4 backdrop-blur-xl transition-colors hover:border-white/35 sm:flex-col sm:gap-4 sm:p-5`;
  const content = (
    <>
      <Icon className="size-6 shrink-0" aria-hidden />
      <span className="flex-1">
        <span className="flex items-center gap-1 text-base font-semibold text-white">
          {t(`${action.key}.title`)}
          <ArrowUpRight
            className="size-4 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden
          />
        </span>
        <span className="mt-1 hidden text-sm leading-relaxed text-pretty text-white/65 sm:block">
          {t(`${action.key}.body`)}
        </span>
      </span>
    </>
  );

  return (
    <motion.li style={{ opacity, y }}>
      <Magnetic strength={0.12} className="block h-full w-full">
        {href.startsWith("#") ? (
          <a href={href} className={className}>
            {content}
          </a>
        ) : (
          <Link href={href} className={className}>
            {content}
          </Link>
        )}
      </Magnetic>
    </motion.li>
  );
}

function ActionContent({ progress }: { progress: MotionValue<number> }) {
  const t = useTranslations("landing.action");
  const visitors = useVisitorCount();
  const headOpacity = useTransform(progress, [0.42, 0.55], [0, 1]);
  const headY = useTransform(progress, [0.42, 0.55], [30, 0]);
  const eyebrowOpacity = useTransform(progress, [0, 0.1], [0, 1]);

  return (
    <div className="relative h-full">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 sm:px-8 md:pb-16">
        <motion.div
          style={{ opacity: eyebrowOpacity }}
          className="absolute top-32 left-4 sm:left-8"
        >
          <Eyebrow>{t("eyebrow")}</Eyebrow>
        </motion.div>

        <div className="relative">
          <motion.div
            style={{ opacity: headOpacity, y: headY }}
            className="max-w-3xl"
          >
            <h2 className="font-heading text-3xl leading-tight text-balance text-white sm:text-5xl lg:text-6xl">
              {t("title")}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-pretty text-white/70 sm:text-base">
              {t("body")}
            </p>
            <p className="mt-3 max-w-xl font-heading text-lg leading-snug text-balance text-amber-200 sm:text-xl">
              {t("closing")}
            </p>
          </motion.div>

          <ul className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {ACTIONS.map((action, index) => (
              <ActionCard
                key={action.key}
                action={action}
                index={index}
                progress={progress}
              />
            ))}
          </ul>

          {visitors !== null ? (
            <motion.p
              style={{ opacity: headOpacity }}
              className="mt-6 text-xs tracking-[0.14em] text-white/55 uppercase"
            >
              {t.rich("visitors", {
                count: visitors,
                n: () => (
                  <span className="font-heading text-lg tracking-normal text-amber-200 tabular-nums">
                    <CountUp value={visitors} />
                  </span>
                ),
              })}
            </motion.p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ActionSection() {
  return (
    <PinnedSection id="action" section="action" className="h-[300vh]">
      {(progress) => <ActionContent progress={progress} />}
    </PinnedSection>
  );
}
