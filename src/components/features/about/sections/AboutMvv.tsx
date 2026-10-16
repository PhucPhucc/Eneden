"use client";

import {
  Compass,
  GraduationCap,
  Lightbulb,
  MapPin,
  Shield,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import Image from "@/components/ui/image";
import {
  ChapterHeading,
  eyebrow,
  IconBadge,
  journalHeading,
  PaperCard,
  Polaroid,
  revealUp,
  STICKY_NOTE,
  Tape,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";

import { chapterLabel, containerWide, FadeIn, sectionClass } from "./shared";

const valueIcons = {
  education: GraduationCap,
  exploration: Compass,
  conservation: Shield,
  innovation: Lightbulb,
  connection: Users,
} as const;

const fieldworkImages = [
  "/about/tram-chim-fieldwork-01.jpg",
  "/about/tram-chim-fieldwork-02.jpg",
  "/about/tram-chim-fieldwork-03.jpg",
  "/about/tram-chim-fieldwork-04.jpg",
] as const;

export function AboutMvv() {
  const t = useTranslations("about");
  const valueItems = t.raw("mvv.values.items") as {
    key: keyof typeof valueIcons;
    title: string;
    body: string;
  }[];
  const fieldworkImageAlts = t.raw("mvv.fieldwork.alts") as string[];
  return (
    <section id="mvv" className={sectionClass}>
      <div className={containerWide}>
        <FadeIn>
          <ChapterHeading
            id="about-mvv-heading"
            icon={Compass}
            eyebrow={chapterLabel(2, t("mvv.eyebrow"))}
            title={t("mvv.title")}
          />
        </FadeIn>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="grid content-start gap-8 lg:col-span-5">
            <FadeIn>
              <article className={cn(STICKY_NOTE, "-rotate-1 p-7 md:p-8")}>
                <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3 bg-paper-card/70" />
                <h3 className={eyebrow({ tone: "stamp", className: "mb-3" })}>
                  {t("mvv.mission.title")}
                </h3>
                <p className="font-display text-2xl leading-snug font-bold text-ink md:text-[1.75rem]">
                  {t("mvv.mission.body")}
                </p>
              </article>
            </FadeIn>
            <FadeIn delay={0.06}>
              <PaperCard shadow="md" radius="2xl" className="p-7 md:p-8">
                <h3 className={eyebrow({ tone: "primary", className: "mb-3" })}>
                  {t("mvv.vision.title")}
                </h3>
                <p className="text-lg leading-relaxed text-ink/90">
                  {t("mvv.vision.body")}
                </p>
              </PaperCard>
            </FadeIn>
          </div>

          <FadeIn delay={0.1} className="lg:col-span-7">
            <figure>
              <ul className="grid grid-cols-2 gap-5 sm:gap-6">
                {fieldworkImages.map((src, index) => (
                  <li
                    key={src}
                    className={cn(
                      "transition-transform duration-300 hover:z-10 hover:scale-105 hover:rotate-0",
                      tiltAt(index, TILTS.scattered),
                    )}
                  >
                    <Polaroid
                      size="sm"
                      aspect="aspect-[4/3]"
                      pins={
                        index % 3 === 0 ? (
                          <Tape className="-top-3 left-1/2 w-16 -translate-x-1/2 rotate-3" />
                        ) : null
                      }
                    >
                      <Image
                        src={src}
                        alt={fieldworkImageAlts[index] ?? ""}
                        fill
                        sizes="(min-width: 1024px) 28vw, 45vw"
                        className="object-cover"
                      />
                    </Polaroid>
                  </li>
                ))}
              </ul>
              <figcaption className="mt-6 flex items-start gap-2">
                <MapPin
                  size={18}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-stamp"
                />
                <span className="font-cute text-base leading-snug text-ink/80">
                  {t("mvv.fieldwork.caption")}
                </span>
              </figcaption>
            </figure>
          </FadeIn>
        </div>

        <FadeIn className="mt-20 md:mt-24">
          <h3 className={cn(journalHeading({ size: "section" }), "mb-8")}>
            {t("mvv.values.title")}
          </h3>
        </FadeIn>
        <ul className="grid grid-cols-2 gap-5 lg:grid-cols-5">
          {valueItems.map((item, index) => (
            <motion.li
              key={item.key}
              {...revealUp({ index, y: 16 })}
              className={cn(
                index === valueItems.length - 1 && "col-span-2 lg:col-span-1",
                tiltAt(index),
              )}
            >
              <PaperCard shadow="md" radius="2xl" className="h-full p-5 md:p-6">
                <IconBadge icon={valueIcons[item.key]} size="sm" tilt />
                <h4 className="mt-5 font-display text-xl leading-tight font-bold text-ink">
                  {item.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">
                  {item.body}
                </p>
              </PaperCard>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
