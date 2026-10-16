import { ArrowUpRight, Volume2, VolumeX } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import Image from "@/components/ui/image";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

import { LanguageSwitcher } from "./LanguageSwitcher";
import type { LanguageOption, NavLink } from "./types";
import { getNavHref } from "./types";

interface DesktopMenuProps {
  currentLocale: Locale;
  navLabel: string;
  logoAlt: string;
  logoVisible: boolean;
  /** The header is drawn as paper: use the logo made for light grounds. */
  paper: boolean;
  navLinks: NavLink[];
  pathname: string;
  isLinkActive: (link: NavLink) => boolean;
  handleChildClick: (
    e: React.MouseEvent<HTMLAnchorElement>,
    hash: string,
    parentHref: string,
  ) => void;
  isPlaying: boolean;
  toggleAudio: () => void;
  musicLabel: string;
  ctaLabel: string;
  languageLabel: string;
  languageOptions: LanguageOption[];
  handleLocaleChange: (locale: Locale) => void;
}

const linkClass =
  "relative inline-flex h-10 items-center rounded-full px-4 font-body text-sm font-medium tracking-tight transition-colors duration-300 hover:bg-foreground/[0.06] hover:text-foreground focus:bg-transparent data-open:bg-foreground/[0.06]";

function ActivePill() {
  return (
    <motion.span
      layoutId="nav-active-pill"
      aria-hidden="true"
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      className="absolute inset-0 rounded-full bg-accent/12 ring-1 ring-accent/30"
    />
  );
}

export function DesktopMenu({
  currentLocale,
  navLabel,
  logoAlt,
  logoVisible,
  paper,
  navLinks,
  pathname,
  isLinkActive,
  handleChildClick,
  isPlaying,
  toggleAudio,
  musicLabel,
  ctaLabel,
  languageLabel,
  languageOptions,
  handleLocaleChange,
}: DesktopMenuProps) {
  return (
    <nav
      aria-label={navLabel}
      data-orientation="horizontal"
      className="hidden h-16 items-center justify-between gap-6 pl-6 pr-3 lg:flex"
    >
      <Link
        href={`/${currentLocale}`}
        className="flex shrink-0 items-center transition-opacity duration-300 hover:opacity-85"
      >
        <Image
          src={
            paper
              ? "/eneden_logo_for_lightBG.avif"
              : "/eneden_logo_for_darkBG.avif"
          }
          alt={logoAlt}
          width={215}
          height={64}
          priority
          data-intro-logo
          className={cn(
            "block h-11 w-auto object-contain transition-opacity duration-500",
            !logoVisible && "opacity-0",
          )}
        />
      </Link>

      <NavigationMenu viewport={false}>
        <NavigationMenuList className="gap-1">
          {navLinks.map((link) => {
            const active = isLinkActive(link);
            const href = getNavHref(link.href, currentLocale);

            return (
              <NavigationMenuItem key={link.href || "home"}>
                {link.children?.length ? (
                  <>
                    <NavigationMenuTrigger
                      className={cn(
                        linkClass,
                        "gap-0.5 pr-3",
                        active ? "text-accent" : "text-muted-foreground",
                      )}
                    >
                      {active && <ActivePill />}
                      <Link href={href} className="relative">
                        {link.label}
                      </Link>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="z-30 min-w-64 rounded-2xl! border border-foreground/10 bg-popover/95! p-2 shadow-2xl shadow-black/50 ring-0! backdrop-blur-2xl">
                      <ul className="flex flex-col gap-0.5">
                        {link.children.map((child) => {
                          const childActive = pathname.startsWith(
                            href + child.href,
                          );

                          return (
                            <li key={child.href}>
                              <NavigationMenuLink
                                asChild
                                className={cn(
                                  "group/child flex items-center gap-3 rounded-xl px-3 py-2.5 font-body text-sm transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground",
                                  childActive
                                    ? "text-accent"
                                    : "text-muted-foreground",
                                )}
                              >
                                <Link
                                  href={href + child.href}
                                  onClick={(e) =>
                                    handleChildClick(e, child.href, link.href)
                                  }
                                >
                                  <span
                                    aria-hidden="true"
                                    className="size-1.5 shrink-0 rounded-full bg-accent/40 transition-all duration-300 group-hover/child:scale-125 group-hover/child:bg-accent"
                                  />
                                  {child.label}
                                </Link>
                              </NavigationMenuLink>
                            </li>
                          );
                        })}
                      </ul>
                    </NavigationMenuContent>
                  </>
                ) : (
                  <NavigationMenuLink
                    asChild
                    className={cn(
                      linkClass,
                      "p-0 px-4",
                      active ? "text-accent" : "text-muted-foreground",
                    )}
                  >
                    <Link href={href}>
                      {active && <ActivePill />}
                      <span className="relative">{link.label}</span>
                    </Link>
                  </NavigationMenuLink>
                )}
              </NavigationMenuItem>
            );
          })}
        </NavigationMenuList>
      </NavigationMenu>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          data-music-toggle
          onClick={toggleAudio}
          aria-label={musicLabel}
          aria-pressed={isPlaying}
          title={musicLabel}
          className="flex size-10 items-center justify-center rounded-full border border-foreground/10 bg-foreground/[0.04] text-muted-foreground transition-colors duration-300 hover:border-accent/40 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          {isPlaying ? (
            <Volume2 size={16} strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <VolumeX size={16} strokeWidth={1.8} aria-hidden="true" />
          )}
        </button>
        <LanguageSwitcher
          label={languageLabel}
          value={currentLocale}
          options={languageOptions}
          onChange={handleLocaleChange}
        />
        <Link
          href={`/${currentLocale}#notebook`}
          className="group ml-1 hidden h-10 items-center xl:inline-flex gap-1.5 rounded-full bg-accent pl-5 pr-4 font-body text-sm font-semibold text-accent-foreground shadow-[0_0_20px_rgba(232,184,74,0.25)] transition-all duration-300 hover:shadow-[0_0_28px_rgba(232,184,74,0.45)] hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {ctaLabel}
          <ArrowUpRight
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </nav>
  );
}
