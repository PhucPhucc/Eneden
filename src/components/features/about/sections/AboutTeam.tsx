"use client";

import { Users } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

import Image from "@/components/ui/image";
import {
  ChapterHeading,
  Chip,
  Polaroid,
  revealUp,
  Tape,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";

import { chapterLabel, containerWide, FadeIn, sectionClass } from "./shared";

export function AboutTeam() {
  const t = useTranslations("about");
  const prefersReducedMotion = useReducedMotion();
  const teamMembers = t.raw("team.members") as {
    name: string;
    role: string;
    bio: string;
    url: string;
  }[];
  return (
    <section id="team" className={sectionClass}>
      <div className={containerWide}>
        <FadeIn>
          <ChapterHeading
            id="about-team-heading"
            icon={Users}
            eyebrow={chapterLabel(3, t("team.eyebrow"))}
            title={t("team.title")}
            hint={t("team.intro")}
          />
        </FadeIn>

        <ul className="grid grid-cols-2 gap-x-5 gap-y-12 sm:gap-x-8 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-16">
          {teamMembers.map((member, index) => (
            <motion.li
              key={member.name}
              {...revealUp({ index: index % 3 })}
              className={tiltAt(index, TILTS.scattered)}
              whileHover={
                prefersReducedMotion ? undefined : { y: -6, rotate: 0 }
              }
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <Polaroid
                aspect="aspect-[900/1273]"
                pins={
                  index % 2 === 0 ? (
                    <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3" />
                  ) : null
                }
                caption={
                  <span className="text-lg font-semibold">{member.name}</span>
                }
              >
                <Image
                  src={member.url}
                  alt={member.name}
                  fill
                  sizes="(min-width: 1024px) 360px, 46vw"
                  className="object-cover"
                />
              </Polaroid>
              <div className="mt-4 px-1">
                <Chip variant="solid">{member.role}</Chip>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">
                  {member.bio}
                </p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
