"use client";

import { Eye } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";

import { useVisitorCount } from "@/components/providers/visitor-count-provider";

export function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale();
  const visitorCount = useVisitorCount();

  return (
    <footer className="w-full py-16 bg-background border-t border-border relative z-10">
      <div className="flex justify-center mb-16">
        <Image
          src="/eneden_logo_for_darkBG.avif"
          alt="Eneden"
          width={300}
          height={64}
          quality={75}
        />
      </div>
      <div className="mb-8 flex justify-center px-8">
        <div
          className="flex items-center gap-2 rounded-full border border-border bg-muted/50 px-4 py-2 text-sm text-muted-foreground"
          aria-live="polite"
        >
          <Eye className="size-4 text-accent" aria-hidden="true" />
          <span className="font-body">{t("visitorCount")}</span>
          <span className="font-body font-semibold tabular-nums text-foreground">
            {visitorCount === null
              ? t("visitorCountLoading")
              : new Intl.NumberFormat(locale).format(visitorCount)}
          </span>
        </div>
      </div>
      <div className="flex flex-col justify-between items-center px-8 gap-4 max-w-7xl mx-auto">
        <div className="text-center md:text-left">
          <p className="font-body text-base font-light text-muted-foreground leading-relaxed">
            {t("copyright")}
          </p>
        </div>

        <div className="flex gap-4 mt-4 md:mt-0">
          {(t.raw("links") as string[]).map((link) => (
            <a
              key={link}
              href="#"
              className="font-body text-xs font-medium tracking-widest text-muted-foreground hover:text-accent transition-colors duration-300"
            >
              {link}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
