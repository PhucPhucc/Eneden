"use client";

import { ArrowUp, ArrowUpRight, Eye, Leaf } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { scrollToTop, useFooterContent } from "./footer-content";
import { getNavHref } from "./nav/types";

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h2 className="mb-5 font-body text-xs font-semibold uppercase tracking-[0.2em] text-accent/80">
        {title}
      </h2>
      <ul className="space-y-3">{children}</ul>
    </div>
  );
}

const footerLinkClass =
  "group inline-flex items-center gap-2 font-body text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground";

/** The landing page's dark footer. Journal pages use `JournalFooter`. */
export function Footer() {
  const {
    t,
    logoAlt,
    locale,
    navLinks,
    aboutLink,
    connectLinks,
    visitorCountLabel,
  } = useFooterContent();

  return (
    <footer className="relative z-10 w-full overflow-hidden border-t border-white/[0.06] bg-background">
      {/* Decorative glow and hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[48rem] max-w-full -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-6 pt-16 pb-8 md:px-8 md:pt-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              href={`/${locale}`}
              className="inline-block transition-opacity duration-300 hover:opacity-85"
            >
              <Image
                src="/eneden_logo_for_darkBG.avif"
                alt={logoAlt}
                width={215}
                height={64}
                quality={75}
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="mt-5 max-w-sm font-body text-sm font-light leading-relaxed text-muted-foreground">
              {t("tagline")}
            </p>
            <div
              className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-1.5 pr-4 text-sm"
              aria-live="polite"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-accent/15 text-accent">
                <Eye className="size-3.5" aria-hidden="true" />
              </span>
              <span className="font-body text-muted-foreground">
                {t("visitorCount")}
              </span>
              <span className="font-body font-semibold tabular-nums text-foreground">
                {visitorCountLabel}
              </span>
            </div>
          </div>

          <FooterColumn title={t("exploreTitle")}>
            {navLinks.map((link) => (
              <li key={link.href || "home"}>
                <Link
                  href={getNavHref(link.href, locale)}
                  className={footerLinkClass}
                >
                  <span
                    aria-hidden="true"
                    className="h-px w-0 bg-accent transition-all duration-300 group-hover:w-3"
                  />
                  {link.label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          {aboutLink?.children?.length ? (
            <FooterColumn title={t("aboutTitle")}>
              {aboutLink.children.map((child) => (
                <li key={child.href}>
                  <Link
                    href={getNavHref(aboutLink.href, locale) + child.href}
                    className={footerLinkClass}
                  >
                    <span
                      aria-hidden="true"
                      className="h-px w-0 bg-accent transition-all duration-300 group-hover:w-3"
                    />
                    {child.label}
                  </Link>
                </li>
              ))}
            </FooterColumn>
          ) : null}

          <FooterColumn title={t("connectTitle")}>
            {connectLinks.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  {...(item.external && {
                    target: "_blank",
                    rel: "noopener noreferrer",
                  })}
                  className={footerLinkClass}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted-foreground transition-colors duration-300 group-hover:border-accent/40 group-hover:text-accent">
                    <item.Icon className="size-4" />
                  </span>
                  <span className="break-all">{item.label}</span>
                  {item.external && (
                    <ArrowUpRight
                      className="size-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </a>
              </li>
            ))}
          </FooterColumn>
        </div>

        <div className="mt-14 flex flex-col-reverse items-center justify-between gap-4 border-t border-white/[0.06] pt-6 md:flex-row">
          <div className="flex flex-col items-center gap-1 text-center md:flex-row md:gap-3 md:text-left">
            <p className="font-body text-xs text-muted-foreground/80">
              {t("copyright")}
            </p>
            <span
              aria-hidden="true"
              className="hidden size-1 rounded-full bg-white/20 md:block"
            />
            <p className="inline-flex items-center gap-1.5 font-body text-xs text-muted-foreground/80">
              <Leaf className="size-3.5 text-emerald-400" aria-hidden="true" />
              {t("madeWith")}
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-4 pr-1.5 font-body text-xs font-medium text-muted-foreground transition-colors duration-300 hover:border-accent/40 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          >
            {t("backToTop")}
            <span className="flex size-6 items-center justify-center rounded-full bg-accent/15 text-accent transition-transform duration-300 group-hover:-translate-y-0.5">
              <ArrowUp className="size-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
