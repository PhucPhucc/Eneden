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
      className="hidden lg:flex items-center justify-between px-8 md:px-12 h-20 w-full"
    >
      {/* Left links */}
      <div className="flex-1 flex justify-start">
        <NavigationMenu viewport={false}>
          <NavigationMenuList className="gap-2">
            {navLinks.map((link) => (
              <NavigationMenuItem key={link.href || "home"}>
                {link.children?.length ? (
                  <>
                    <NavigationMenuTrigger
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-4 py-2 text-base md:text-lg font-bold font-body tracking-tight transition-all duration-300 mix-blend-difference text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]",
                        isLinkActive(link)
                          ? "scale-105 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                          : "opacity-80 hover:opacity-100 hover:scale-105",
                      )}
                    >
                      <Link
                        href={getNavHref(link.href, currentLocale)}
                        className="inline-flex items-center text-inherit font-inherit tracking-tight"
                      >
                        {link.label}
                      </Link>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="z-30 min-w-60 overflow-hidden rounded-xl border border-accent/15 bg-card p-1.5 shadow-xl shadow-black/40 ring-0 backdrop-blur-2xl">
                      <ul className="flex flex-col gap-0.5">
                        {link.children.map((child) => (
                          <li key={child.href}>
                            <NavigationMenuLink
                              asChild
                              className={cn(
                                "block rounded-lg px-3 py-2 text-sm font-body transition-colors duration-200 hover:bg-muted/60 hover:text-accent-ink",
                                pathname.startsWith(
                                  getNavHref(link.href, currentLocale) +
                                    child.href,
                                )
                                  ? "bg-muted text-accent-ink font-medium"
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
                      "inline-flex items-center justify-center rounded-full px-4 py-2 text-base md:text-lg font-bold font-body tracking-tight transition-all duration-300 mix-blend-difference text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]",
                      isLinkActive(link)
                        ? "scale-105 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                        : "opacity-80 hover:opacity-100 hover:scale-105",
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
      </div>

      {/* Center Logo */}
      <Link
        href={`/${currentLocale}`}
        className="flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-105"
      >
        <Image
          src="/eneden_logo_for_darkBG_withoutTEXT.avif"
          alt={logoAlt}
          width={48}
          height={48}
          className="h-10 w-auto object-contain"
        />
      </Link>

      {/* Right CTA buttons */}
      <div className="flex-1 flex items-center justify-end gap-3 shrink-0">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleAudio}
          className="h-10 w-10 shrink-0 rounded-full border border-muted-foreground bg-card text-muted-foreground shadow-lg shadow-black/20 outline-none ring-0 backdrop-blur-xl transition-all duration-300 hover:border-accent/45 hover:bg-muted/90 hover:text-accent-ink focus:border-accent/70 focus-visible:ring-2 focus-visible:ring-ring"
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
