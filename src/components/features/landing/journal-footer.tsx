"use client";

import { ArrowUp, ArrowUpRight, Eye, Leaf } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import Image from "@/components/ui/image";
import {
  DASHED_RULE,
  Eyebrow,
  Handwritten,
  inkStamp,
  PaperCard,
  Polaroid,
  StickerButton,
  Tape,
  TapeCorners,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";

import { scrollToTop, useFooterContent } from "./footer-content";
import { getNavHref } from "./nav/types";

function FooterColumn({
  title,
  children,
  className,
  listClassName = "space-y-2 sm:space-y-2.5",
}: {
  title: string;
  children: ReactNode;
  className?: string;
  listClassName?: string;
}) {
  return (
    <div className={className}>
      <Eyebrow className="mb-3 sm:mb-4">{title}</Eyebrow>
      <ul className={listClassName}>{children}</ul>
    </div>
  );
}

const footerLinkClass =
  "group inline-flex items-center gap-2 text-sm text-ink/80 transition-colors hover:text-primary focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** A dash that grows into a pencil stroke on hover. */
function LinkMark() {
  return (
    <span
      aria-hidden="true"
      className="h-0.5 w-0 rounded-full bg-primary transition-all duration-300 group-hover:w-3"
    />
  );
}

/** A photo pinned into the journal that leads to another page of the site. */
function Postcard({
  href,
  src,
  caption,
  className,
}: {
  href: string;
  src: string;
  caption: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "relative block w-32 shrink-0 transition-transform hover:z-10 hover:rotate-0 focus-visible:z-10 focus-visible:rounded focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none xl:w-36",
        className,
      )}
    >
      <Polaroid
        size="sm"
        aspect="aspect-[4/3]"
        caption={caption}
        pins={
          <Tape
            size="sm"
            className="-top-2.5 left-1/2 -translate-x-1/2 -rotate-3"
          />
        }
      >
        <Image src={src} alt="" fill sizes="144px" className="object-cover" />
      </Polaroid>
    </Link>
  );
}

/**
 * The journal pages' footer: the back cover of the field notebook. The last
 * column pins postcards to the ecosystem map and back to the landing scene;
 * the landing page leaves out the latter, which would only lead to itself.
 */
export function JournalFooter({ postcard = true }: { postcard?: boolean }) {
  const { t, logoAlt, locale, navLinks, connectLinks, visitorCountLabel } =
    useFooterContent();

  return (
    <footer className="px-4 pt-10 pb-8 sm:px-6 sm:pt-16 sm:pb-10 md:pt-20">
      <PaperCard className="mx-auto max-w-6xl p-5 sm:p-8 md:p-10">
        <TapeCorners />
        {/* Phones: brand, then the links in two columns, then the contact
            channels in a row; the postcards only show from tablets up,
            tucked under the contact column beside the taller link list. */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-10 lg:grid-cols-[1.3fr_0.9fr_1.2fr_1.6fr]">
          <div className="col-span-2 lg:col-span-1">
            <Link
              href={`/${locale}`}
              className="inline-block transition-opacity hover:opacity-85"
            >
              <Image
                src="/eneden_logo_for_lightBG.avif"
                alt={logoAlt}
                width={215}
                height={64}
                quality={75}
                className="h-11 w-auto object-contain sm:h-14"
              />
            </Link>
            <Handwritten tone="muted" className="mt-3 max-w-sm sm:mt-4">
              {t("tagline")}
            </Handwritten>
            <p
              aria-live="polite"
              className={cn(
                inkStamp({ size: "sm" }),
                "mt-4 w-fit -rotate-3 flex-row gap-2 sm:mt-6 border-stamp px-3 py-1.5 text-xs text-stamp",
              )}
            >
              <Eye className="size-3.5" aria-hidden="true" />
              <span className="font-semibold tracking-wide">
                {t("visitorCount")}
              </span>
              <span className="font-display text-base font-bold tabular-nums">
                {visitorCountLabel}
              </span>
            </p>
          </div>

          <FooterColumn
            title={t("exploreTitle")}
            className="col-span-2 sm:col-span-1 sm:row-span-2 lg:row-span-1"
            listClassName="grid grid-cols-2 gap-x-4 gap-y-2 sm:block sm:space-y-2.5"
          >
            {navLinks.map((link) => (
              <li key={link.href || "home"}>
                <Link
                  href={getNavHref(link.href, locale)}
                  className={footerLinkClass}
                >
                  <LinkMark />
                  {link.label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn
            title={t("connectTitle")}
            className="col-span-2 sm:col-span-1"
            listClassName="flex flex-wrap gap-x-4 gap-y-2.5 sm:block sm:space-y-2.5"
          >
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
                  <span className="flex size-7 shrink-0 items-center sm:size-8 justify-center rounded-full border-2 border-ink bg-accent text-ink transition-transform group-hover:-rotate-6">
                    <item.Icon className="size-4" />
                  </span>
                  <span className="break-all">{item.label}</span>
                  {item.external && (
                    <ArrowUpRight
                      className="hidden size-3.5 opacity-0 transition-opacity group-hover:opacity-100 sm:block"
                      aria-hidden="true"
                    />
                  )}
                </a>
              </li>
            ))}
          </FooterColumn>

          <div className="hidden items-start pt-2 sm:flex lg:justify-end">
            <Postcard
              href={getNavHref("map", locale)}
              src="/images/games/mekong-croc/mangrove-arena.webp"
              caption={t("ecosystemPostcard")}
              className="-rotate-3"
            />
            {postcard ? (
              <Postcard
                href={`/${locale}`}
                src="/journal/delta-sunset.webp"
                caption={t("postcard")}
                className="mt-8 -ml-6 rotate-2"
              />
            ) : null}
          </div>
        </div>

        <div
          className={cn(
            "mt-7 flex flex-col-reverse items-center justify-between gap-3 border-t-2 pt-5 sm:mt-10 sm:gap-4 sm:pt-6 md:flex-row",
            DASHED_RULE,
          )}
        >
          <div className="flex flex-col items-center gap-1 text-center text-xs text-ink/70 md:flex-row md:gap-3 md:text-left">
            <p>{t("copyright")}</p>
            <span
              aria-hidden="true"
              className="hidden size-1 rounded-full bg-paper-edge md:block"
            />
            <p className="inline-flex items-center gap-1.5">
              <Leaf className="size-3.5 text-primary" aria-hidden="true" />
              {t("madeWith")}
            </p>
          </div>

          <StickerButton
            type="button"
            size="sm"
            raised={false}
            onClick={scrollToTop}
          >
            {t("backToTop")}
            <ArrowUp className="size-4" aria-hidden="true" />
          </StickerButton>
        </div>
      </PaperCard>
    </footer>
  );
}
