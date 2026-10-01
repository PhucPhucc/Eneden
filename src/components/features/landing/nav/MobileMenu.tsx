import { Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

import { LanguageSwitcher } from "./LanguageSwitcher";
import type { LanguageOption, NavLink } from "./types";
import { getNavHref } from "./types";

interface MobileMenuProps {
  currentLocale: Locale;
  logoAlt: string;
  navLinks: NavLink[];
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  isLinkActive: (link: NavLink) => boolean;
  isPlaying: boolean;
  toggleAudio: () => void;
  languageLabel: string;
  languageOptions: LanguageOption[];
  handleLocaleChange: (locale: Locale) => void;
  tNavLearn: string;
  tNavProtect: string;
  tNavCloseMenu: string;
  tNavOpenMenu: string;
}

export function MobileMenu({
  currentLocale,
  logoAlt,
  navLinks,
  mobileOpen,
  setMobileOpen,
  isLinkActive,
  isPlaying,
  toggleAudio,
  languageLabel,
  languageOptions,
  handleLocaleChange,
  tNavLearn,
  tNavProtect,
  tNavCloseMenu,
  tNavOpenMenu,
}: MobileMenuProps) {
  return (
    <>
      {/* Mobile Nav Header */}
      <nav
        aria-label="Main"
        data-orientation="vertical"
        className="lg:hidden flex items-center justify-between px-5 h-16"
      >
        <Link
          href={`/${currentLocale}`}
          className="flex items-center shrink-0 transition-transform duration-300 hover:scale-105"
        >
          <Image
            src="/eneden_logo_for_darkBG_withoutTEXT.avif"
            alt={logoAlt}
            width={44}
            height={44}
            className="block h-10 w-auto object-contain"
          />
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="relative size-8 flex items-center justify-center text-muted-foreground"
          aria-label={mobileOpen ? tNavCloseMenu : tNavOpenMenu}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <svg
              fill="none"
              viewBox="0 0 16 16"
              width="16"
              height="16"
              aria-hidden="true"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                d="M3.5 3.5l9 9M12.5 3.5l-9 9"
              />
            </svg>
          ) : (
            <svg
              id="hamburger"
              fill="none"
              viewBox="0 0 16 16"
              width="16"
              height="16"
              aria-hidden="true"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                d="M1.5 3.5h13M1.5 8h13M1.5 12.5h13"
              />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden border-t border-border max-h-[calc(85vh-4rem)] overflow-y-auto"
          >
            <div className="px-4 py-6 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href || "home"}
                  href={getNavHref(link.href, currentLocale)}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "block px-4 py-2.5 rounded-xl text-base font-medium transition-all duration-300 font-body hover:bg-muted/80 hover:text-accent-ink",
                    isLinkActive(link)
                      ? "bg-muted text-accent-ink font-medium"
                      : "text-muted-foreground",
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-4 pt-5 border-t border-border space-y-4">
                <Button
                  variant="outline"
                  onClick={toggleAudio}
                  className="flex w-full items-center justify-center gap-2 h-10 rounded-full border border-muted-foreground bg-card font-body text-sm font-medium text-muted-foreground shadow-lg shadow-black/20 outline-none ring-0 backdrop-blur-xl transition-all duration-300 hover:border-accent/45 hover:bg-muted/90 hover:text-accent-ink focus:border-accent/70 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {isPlaying ? (
                    <>
                      <Volume2 size={16} strokeWidth={1.8} />{" "}
                      {currentLocale === "vi" ? "Tắt nhạc" : "Mute Music"}
                    </>
                  ) : (
                    <>
                      <VolumeX size={16} strokeWidth={1.8} />{" "}
                      {currentLocale === "vi" ? "Bật nhạc" : "Play Music"}
                    </>
                  )}
                </Button>
                <a
                  href="#action"
                  onClick={() => setMobileOpen(false)}
                  className="block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-300 font-body"
                >
                  {tNavLearn}
                </a>
                <a
                  href="#action"
                  onClick={() => setMobileOpen(false)}
                  className="inline-block text-sm font-medium tracking-wide text-accent-foreground bg-accent hover:bg-accent/80 px-6 py-2.5 rounded-full transition-all duration-300 font-body"
                >
                  {tNavProtect}
                </a>
                <LanguageSwitcher
                  label={languageLabel}
                  value={currentLocale}
                  options={languageOptions}
                  onChange={handleLocaleChange}
                  fullWidth
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
