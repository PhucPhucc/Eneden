"use client";

import { Globe, Mail } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { ComponentType } from "react";

import { useVisitorCount } from "@/components/providers/visitor-count-provider";
import { hasLocale, type Locale } from "@/i18n/config";

import type { NavLink } from "./nav/types";

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.69c0-.85.24-1.43 1.46-1.43h1.56V4.63a20.9 20.9 0 0 0-2.27-.12c-2.25 0-3.79 1.37-3.79 3.89v2.16H7.92v2.94h2.54V21h3.04Z" />
    </svg>
  );
}

export interface FooterConnectLink {
  href: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
  external: boolean;
}

/**
 * What every footer shows: site links, the about-page sections, contact
 * channels and the visitor count. The landing and journal footers only
 * differ in how they draw it.
 */
export function useFooterContent() {
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");
  const tAbout = useTranslations("about");
  const rawLocale = useLocale();
  const locale: Locale = hasLocale(rawLocale) ? rawLocale : "vi";
  const visitorCount = useVisitorCount();

  const navLinks = tNav.raw("links") as NavLink[];
  const aboutLink = navLinks.find((link) => link.href === "about-us");

  const connectLinks: FooterConnectLink[] = [
    {
      href: tAbout("contact.websiteUrl"),
      label: tAbout("contact.websiteDisplay"),
      Icon: Globe,
      external: true,
    },
    {
      href: tAbout("contact.facebookUrl"),
      label: tAbout("contact.facebookDisplay"),
      Icon: FacebookIcon,
      external: true,
    },
    {
      href: `mailto:${tAbout("contact.email")}`,
      label: tAbout("contact.email"),
      Icon: Mail,
      external: false,
    },
  ];

  const visitorCountLabel =
    visitorCount === null
      ? t("visitorCountLoading")
      : new Intl.NumberFormat(locale).format(visitorCount);

  return {
    t,
    logoAlt: tNav("logoAlt"),
    locale,
    navLinks,
    aboutLink,
    connectLinks,
    visitorCountLabel,
  };
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}
