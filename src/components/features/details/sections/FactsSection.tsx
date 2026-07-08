"use client";

import { LightbulbIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Locale } from "@/i18n/config";
import type { AnimalFact } from "@/types/animal";

import { fadeInUp } from "./sectionMotion";

interface FactsSectionProps {
  facts: AnimalFact[];
  locale: Locale;
}

export function FactsSection({ facts, locale }: FactsSectionProps) {
  const t = useTranslations("details");

  if (!facts.length) return null;

  return (
    <motion.section {...fadeInUp} className="border-t border-border py-16">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-8 flex items-center gap-3">
          <span className="rounded-xl bg-accent/20 p-2.5">
            <LightbulbIcon className="size-5 text-accent-foreground" />
          </span>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {t("facts")}
          </h2>
        </div>

        <Accordion type="single" collapsible className="w-full space-y-3">
          {facts.map((fact, index) => {
            const title = locale === "vi" ? fact.titleVi : fact.titleEn;
            const content = locale === "vi" ? fact.contentVi : fact.contentEn;

            if (!title.trim() && !content.trim()) return null;

            return (
              <AccordionItem
                key={`${title}-${index}`}
                value={`fact-${index}`}
                className="rounded-xl border border-border bg-card px-4"
              >
                <AccordionTrigger className="gap-4 py-4 no-underline hover:no-underline">
                  <span className="text-left">
                    <span className="mb-1 block text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      {t("factLabel", { index: index + 1 })}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {title}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                  {content}
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>
    </motion.section>
  );
}
