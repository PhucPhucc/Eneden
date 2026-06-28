"use client";

import { ChevronDown, Languages } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  type Variants,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  getLocalizedPath,
  hasLocale,
  type Locale,
  locales,
} from "@/i18n/config";

interface NavLink {
  href: string;
  label: string;
}

function getNavHref(path: string, locale: Locale) {
  return path ? `/${locale}/${path}` : `/${locale}`;
}

interface LanguageOption {
  locale: Locale;
  label: string;
}

interface LanguageDropdownProps {
  label: string;
  value: Locale;
  options: LanguageOption[];
  onChange: (locale: Locale) => void;
  fullWidth?: boolean;
}

const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: -6, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

function LanguageDropdown({
  label,
  value,
  options,
  onChange,
  fullWidth = false,
}: LanguageDropdownProps) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.locale === value);

  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setOpen(false);
    }
  }

  function handleSelect(locale: Locale) {
    onChange(locale);
    setOpen(false);
  }

  return (
    <div
      className={`relative ${fullWidth ? "w-full" : ""}`}
      onBlur={handleBlur}
    >
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`group flex h-10 items-center justify-between gap-2 rounded-full border border-accent/20 bg-card/80 px-3 font-body text-xs font-medium text-muted-foreground shadow-lg shadow-black/20 outline-none ring-1 ring-border backdrop-blur-xl transition-all duration-300 hover:border-accent/45 hover:bg-muted/90 hover:text-accent focus:border-accent/70 focus:ring-accent/25 ${
          fullWidth ? "w-full" : "min-w-32"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent ring-1 ring-accent/15 transition-colors duration-300 group-hover:bg-accent/15">
            <Languages size={13} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          size={14}
          strokeWidth={1.8}
          aria-hidden="true"
          className={`shrink-0 text-accent/70 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={`absolute top-full z-50 mt-2 overflow-hidden rounded-xl border border-accent/15 bg-card/95 p-1 shadow-xl shadow-black/45 ring-1 ring-border backdrop-blur-2xl ${
              fullWidth ? "left-0 right-0" : "right-0 min-w-40"
            }`}
            role="listbox"
            aria-label={label}
          >
            {options.map((option) => {
              const isActive = option.locale === value;

              return (
                <button
                  key={option.locale}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => handleSelect(option.locale)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left font-body text-sm transition-colors duration-200 ${
                    isActive
                      ? "bg-accent/12 text-accent"
                      : "text-muted-foreground hover:bg-foreground/5 hover:text-accent"
                  }`}
                >
                  <span>{option.label}</span>
                  <span className="font-semibold text-xs tracking-widest text-current/60">
                    {option.locale.toUpperCase()}
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Nav() {
  const tNav = useTranslations("nav");
  const tLang = useTranslations("language");
  const { scrollY } = useScroll();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathnameLocale = pathname.split("/")[1] ?? "";
  const currentLocale = hasLocale(pathnameLocale) ? pathnameLocale : "vi";
  const languageOptions = locales.map((locale) => ({
    locale,
    label: tLang(locale as "vi" | "en"),
  }));
  const navLinks = tNav.raw("links") as NavLink[];

  function handleLocaleChange(nextLocale: Locale) {
    router.replace(getLocalizedPath(pathname, nextLocale));
    setMobileOpen(false);
  }

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 50);
  });

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={`fixed left-1/2 -translate-x-1/2 z-50
        w-[calc(100%-2rem)] max-w-6xl
        rounded-2xl border border-border
        transition-all duration-500
        ${
          scrolled
            ? "top-3 bg-card/85 backdrop-blur-2xl shadow-lg shadow-black/20"
            : "top-4 bg-card/60 backdrop-blur-xl"
        }`}
    >
      {/* Desktop Nav */}
      <nav
        aria-label="Main"
        data-orientation="horizontal"
        className="hidden lg:flex items-center justify-between px-5 h-14"
      >
        {/* Logo */}
        <Link href={`/${currentLocale}`} className="flex items-center shrink-0">
          <Image
            src="/eneden_logo_for_darkBG.avif"
            alt={tNav("logoAlt")}
            width={140}
            height={44}
            priority
            className="block"
          />
        </Link>

        {/* Center links */}
        <div className="flex items-center gap-0.5">
          {navLinks.map((link) => (
            <Link
              key={link.href || "home"}
              href={getNavHref(link.href, currentLocale)}
              className="px-3.5 py-1.5 text-sm font-normal text-muted-foreground hover:text-accent transition-colors duration-300 font-body tracking-tight"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right CTA buttons */}
        <div className="flex items-center gap-3 shrink-0">
          {/* <Link
            href="#action"
            className="text-[12px] font-[500] text-white/35 hover:text-[#e9c176] transition-colors duration-300 font-body"
          >
            {tNav("learn")}
          </Link> */}
          {/* <Link
            href="#action"
            className="text-[12px] font-[500] tracking-[0.01em] text-background bg-[#e9c176] hover:bg-[#e9c176] px-4 py-1.5 rounded-full transition-all duration-300 font-body"
          >
            {tNav("protect")}
          </Link> */}
          <LanguageDropdown
            label={tLang("label")}
            value={currentLocale}
            options={languageOptions}
            onChange={handleLocaleChange}
          />
        </div>
      </nav>

      {/* Mobile Nav */}
      <nav
        aria-label="Main"
        data-orientation="vertical"
        className="lg:hidden flex items-center justify-between px-4 h-13"
      >
        <Link href={`/${currentLocale}`} className="flex items-center shrink-0">
          <Image
            src="/eneden_logo_for_darkBG.avif"
            alt={tNav("logoAlt")}
            width={120}
            height={44}
            priority
            className="block"
          />
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="relative size-8 flex items-center justify-center text-muted-foreground"
          aria-label={mobileOpen ? tNav("closeMenu") : tNav("openMenu")}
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
            className="overflow-hidden border-t border-border"
          >
            <div className="px-4 py-6 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href || "home"}
                  href={getNavHref(link.href, currentLocale)}
                  onClick={() => setMobileOpen(false)}
                  className="block text-base font-normal text-muted-foreground hover:text-accent transition-colors duration-300 font-body"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-5 border-t border-border space-y-4">
                <a
                  href="#action"
                  onClick={() => setMobileOpen(false)}
                  className="block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-300 font-body"
                >
                  {tNav("learn")}
                </a>
                <a
                  href="#action"
                  onClick={() => setMobileOpen(false)}
                  className="inline-block text-sm font-medium tracking-wide text-accent-foreground bg-accent hover:bg-accent/80 px-6 py-2.5 rounded-full transition-all duration-300 font-body"
                >
                  {tNav("protect")}
                </a>
                <LanguageDropdown
                  label={tLang("label")}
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
    </motion.header>
  );
}
