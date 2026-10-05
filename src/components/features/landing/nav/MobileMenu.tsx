import { ArrowUpRight, Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

import { LanguageSwitcher } from "./LanguageSwitcher";
import type { LanguageOption, NavLink } from "./types";
import { getNavHref } from "./types";

interface MobileMenuProps {
  currentLocale: Locale;
  navLabel: string;
  logoAlt: string;
  logoVisible: boolean;
  /** The header is drawn as paper: use the logo made for light grounds. */
  paper: boolean;
  navLinks: NavLink[];
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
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
  openMenuLabel: string;
  closeMenuLabel: string;
}

const iconButtonClass =
  "flex size-10 items-center justify-center rounded-full border border-foreground/10 bg-foreground/[0.04] text-muted-foreground transition-colors duration-300 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60";

const PANEL_ID = "mobile-nav-panel";

export function MobileMenu({
  currentLocale,
  navLabel,
  logoAlt,
  logoVisible,
  paper,
  navLinks,
  mobileOpen,
  setMobileOpen,
  isLinkActive,
  handleChildClick,
  isPlaying,
  toggleAudio,
  musicLabel,
  ctaLabel,
  languageLabel,
  languageOptions,
  handleLocaleChange,
  openMenuLabel,
  closeMenuLabel,
}: MobileMenuProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, setMobileOpen]);

  return (
    <div className="lg:hidden">
      <div className="flex h-14 items-center justify-between pl-4 pr-2">
        <Link
          href={`/${currentLocale}`}
          onClick={() => setMobileOpen(false)}
          className="flex shrink-0 items-center"
        >
          <Image
            src={
              paper
                ? "/eneden_logo_for_lightBG.avif"
                : "/eneden_logo_for_darkBG.avif"
            }
            alt={logoAlt}
            width={175}
            height={52}
            priority
            data-intro-logo
            className={cn(
              "block h-9 w-auto object-contain transition-opacity duration-500",
              !logoVisible && "opacity-0",
            )}
          />
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-music-toggle
            onClick={toggleAudio}
            aria-label={musicLabel}
            aria-pressed={isPlaying}
            className={iconButtonClass}
          >
            {isPlaying ? (
              <Volume2 size={16} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <VolumeX size={16} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? closeMenuLabel : openMenuLabel}
            aria-expanded={mobileOpen}
            aria-controls={PANEL_ID}
            className={cn(iconButtonClass, mobileOpen && "text-accent")}
          >
            <span aria-hidden="true" className="relative block h-3 w-4">
              {[0, 1, 2].map((line) => (
                <motion.span
                  key={line}
                  initial={false}
                  animate={
                    mobileOpen
                      ? {
                          top: "50%",
                          rotate: line === 1 ? 0 : line === 0 ? 45 : -45,
                          opacity: line === 1 ? 0 : 1,
                        }
                      : {
                          top: `${line * 50}%`,
                          rotate: 0,
                          opacity: 1,
                        }
                  }
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="absolute left-0 h-[1.5px] w-full -translate-y-1/2 rounded-full bg-current"
                />
              ))}
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            id={PANEL_ID}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <nav
              aria-label={navLabel}
              data-orientation="vertical"
              className="max-h-[calc(85dvh-3.5rem)] overflow-y-auto border-t border-foreground/10 px-3 pb-4 pt-3"
            >
              <ul className="space-y-1">
                {navLinks.map((link, index) => {
                  const active = isLinkActive(link);
                  const href = getNavHref(link.href, currentLocale);

                  return (
                    <motion.li
                      key={link.href || "home"}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * index, duration: 0.25 }}
                    >
                      <Link
                        href={href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-4 py-3 font-body text-base font-medium transition-colors duration-300 hover:bg-foreground/[0.06] hover:text-foreground",
                          active
                            ? "bg-accent/10 text-accent ring-1 ring-accent/25"
                            : "text-muted-foreground",
                        )}
                      >
                        {link.label}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-accent shadow-[0_0_8px_rgba(232,184,74,0.8)]"
                          />
                        )}
                      </Link>
                      {link.children?.length ? (
                        <ul className="ml-6 mt-1 mb-2 space-y-0.5 border-l border-foreground/10 pl-3">
                          {link.children.map((child) => (
                            <li key={child.href}>
                              <Link
                                href={href + child.href}
                                onClick={(e) =>
                                  handleChildClick(e, child.href, link.href)
                                }
                                className="block rounded-lg px-3 py-2 font-body text-sm text-muted-foreground/80 transition-colors duration-200 hover:bg-foreground/[0.04] hover:text-accent"
                              >
                                {child.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </motion.li>
                  );
                })}
              </ul>

              <div className="mt-4 space-y-3 border-t border-foreground/10 pt-4">
                <LanguageSwitcher
                  label={languageLabel}
                  value={currentLocale}
                  options={languageOptions}
                  onChange={handleLocaleChange}
                  fullWidth
                />
                <Link
                  href={`/${currentLocale}#notebook`}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-accent font-body text-sm font-semibold text-accent-foreground shadow-[0_0_20px_rgba(232,184,74,0.25)] transition-all duration-300 hover:brightness-105"
                >
                  {ctaLabel}
                  <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
