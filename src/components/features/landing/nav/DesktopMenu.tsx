import { Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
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
  logoAlt: string;
  logoVisible: boolean;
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
  languageLabel: string;
  languageOptions: LanguageOption[];
  handleLocaleChange: (locale: Locale) => void;
}

export function DesktopMenu({
  currentLocale,
  logoAlt,
  logoVisible,
  navLinks,
  pathname,
  isLinkActive,
  handleChildClick,
  isPlaying,
  toggleAudio,
  languageLabel,
  languageOptions,
  handleLocaleChange,
}: DesktopMenuProps) {
  return (
    <nav
      aria-label="Main"
      data-orientation="horizontal"
      className="hidden lg:flex items-center justify-between px-6 h-20"
    >
      {/* Logo */}
      <Link
        href={`/${currentLocale}`}
        className="flex items-center shrink-0 transition-transform duration-300 hover:scale-105"
      >
        <Image
          src="/eneden_logo_for_darkBG.avif"
          alt={logoAlt}
          width={215}
          height={64}
          priority
          data-intro-logo
          className={cn(
            "block h-14 w-auto object-contain transition-opacity duration-500",
            !logoVisible && "opacity-0",
          )}
        />
      </Link>

      {/* Center links */}
      <NavigationMenu viewport={false}>
        <NavigationMenuList className="gap-2">
          {navLinks.map((link) => (
            <NavigationMenuItem key={link.href || "home"}>
              {link.children?.length ? (
                <>
                  <NavigationMenuTrigger
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium font-body tracking-tight transition-all duration-300 hover:bg-muted/80 hover:text-accent",
                      isLinkActive(link)
                        ? "bg-muted text-accent font-medium"
                        : "text-muted-foreground",
                    )}
                  >
                    <Link
                      href={getNavHref(link.href, currentLocale)}
                      className="inline-flex items-center text-sm font-inherit tracking-tight"
                    >
                      {link.label}
                    </Link>
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="z-30 min-w-60 overflow-hidden rounded-xl border border-accent/15 bg-card/95 p-1.5 shadow-xl shadow-black/40 ring-0 backdrop-blur-2xl">
                    <ul className="flex flex-col gap-0.5">
                      {link.children.map((child) => (
                        <li key={child.href}>
                          <NavigationMenuLink
                            asChild
                            className={cn(
                              "block rounded-lg px-3 py-2 text-sm font-body transition-colors duration-200 hover:bg-muted/60 hover:text-accent",
                              pathname.startsWith(
                                getNavHref(link.href, currentLocale) +
                                  child.href,
                              )
                                ? "bg-muted text-accent font-medium"
                                : "text-muted-foreground",
                            )}
                          >
                            <Link
                              href={
                                getNavHref(link.href, currentLocale) +
                                child.href
                              }
                              onClick={(e) =>
                                handleChildClick(e, child.href, link.href)
                              }
                            >
                              {child.label}
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </>
              ) : (
                <NavigationMenuLink
                  asChild
                  className={cn(
                    "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium font-body tracking-tight transition-all duration-300 hover:bg-muted/80 hover:text-accent",
                    isLinkActive(link)
                      ? "bg-muted text-accent font-medium"
                      : "text-muted-foreground",
                  )}
                >
                  <Link href={getNavHref(link.href, currentLocale)}>
                    {link.label}
                  </Link>
                </NavigationMenuLink>
              )}
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>

      {/* Right CTA buttons */}
      <div className="flex items-center gap-3 shrink-0">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleAudio}
          className="h-10 w-10 shrink-0 rounded-full border border-accent/20 bg-card/80 text-muted-foreground shadow-lg shadow-black/20 outline-none ring-1 ring-border backdrop-blur-xl transition-all duration-300 hover:border-accent/45 hover:bg-muted/90 hover:text-accent focus:border-accent/70 focus:ring-accent/25"
          aria-label="Toggle background music"
        >
          {isPlaying ? (
            <Volume2 size={16} strokeWidth={1.8} />
          ) : (
            <VolumeX size={16} strokeWidth={1.8} />
          )}
        </Button>
        <LanguageSwitcher
          label={languageLabel}
          value={currentLocale}
          options={languageOptions}
          onChange={handleLocaleChange}
        />
      </div>
    </nav>
  );
}
