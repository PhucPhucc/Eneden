"use client";

import { BookOpenIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import { fadeInUp } from "./sectionMotion";

interface StorySectionProps {
  story: string;
}

export function StorySection({ story }: StorySectionProps) {
  const t = useTranslations("details");

  if (!story.trim()) return null;

  return (
    <motion.section
      {...fadeInUp}
      className="border-t border-border bg-muted/40 py-16"
    >
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-8 flex items-center gap-3">
          <span className="rounded-xl bg-primary/10 p-2.5">
            <BookOpenIcon className="size-5 text-primary" />
          </span>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {t("story")}
          </h2>
        </div>
        <p className="text-base leading-relaxed whitespace-pre-line text-foreground/80">
          {story}
        </p>
      </div>
    </motion.section>
  );
}
