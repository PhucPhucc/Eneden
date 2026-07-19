"use client";

import { ChevronDown, Languages, Volume2, VolumeX } from "lucide-react";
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
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  getLocalizedPath,
  hasLocale,
  type Locale,
  locales,
} from "@/i18n/config";
import { cn } from "@/lib/utils";

interface NavLinkChild {
  href: string;
  label: string;
}

interface NavLink {
  href: string;
  label: string;
  children?: NavLinkChild[];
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
      <Button
        variant="outline"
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
      </Button>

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
                <Button
                  key={option.locale}
                  variant={isActive ? "default" : "outline"}
                  onClick={() => handleSelect(option.locale)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-3 py-2.5 mt-1 text-left font-body text-sm transition-colors duration-200",
                    isActive
                      ? "bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground"
                      : "bg-card text-muted-foreground",
                  )}
                >
                  <span>{option.label}</span>
                  <span className="font-semibold text-xs tracking-widest text-current/60">
                    {option.locale.toUpperCase()}
                  </span>
                </Button>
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
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio("/Balance.mp3");
      audioRef.current.loop = true;
      audioRef.current.volume = 0.3;
    }

    const playPromise = audioRef.current.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(console.error);
      }
    }
  };

  const languageOptions = locales.map((locale) => ({
    locale,
    label: tLang(locale as "vi" | "en"),
  }));
  const navLinks = tNav.raw("links") as NavLink[];

  function scrollToSection(hash: string, parentHref: string) {
    const targetPath = getNavHref(parentHref, currentLocale);
    if (pathname !== targetPath) return false;
    const el = document.querySelector(hash);
    if (!el) return false;
    const navOffset = 80;
    const top = el.getBoundingClientRect().top + window.scrollY - navOffset;
    window.scrollTo({ top, behavior: "smooth" });
    return true;
  }

  function handleChildClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    hash: string,
    parentHref: string,
  ) {
    const scrolled = scrollToSection(hash, parentHref);
    if (scrolled) e.preventDefault();
    setMobileOpen(false);
  }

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
        <NavigationMenu viewport={false}>
          <NavigationMenuList className="gap-2">
            {navLinks.map((link) => (
              <NavigationMenuItem key={link.href || "home"}>
                {link.children?.length ? (
                  <>
                    <NavigationMenuTrigger className="inline-flex items-center gap-0 px-3 py-1.5 text-sm font-normal font-body tracking-tight text-muted-foreground transition-colors duration-300 hover:text-accent">
                      <Link
                        href={getNavHref(link.href, currentLocale)}
                        className="inline-flex items-center p-1.5 text-sm font-normal font-body tracking-tight text-muted-foreground transition-colors duration-300 hover:text-accent"
                      >
                        {link.label}
                      </Link>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="min-w-60 overflow-hidden rounded-xl border border-accent/15 bg-card/95 p-1.5 shadow-xl shadow-black/40 ring-0 backdrop-blur-2xl">
                      <ul className="flex flex-col gap-0.5">
                        {link.children.map((child) => (
                          <li key={child.href}>
                            <NavigationMenuLink asChild>
                              <Link
                                href={
                                  getNavHref(link.href, currentLocale) +
                                  child.href
                                }
                                onClick={(e) =>
                                  handleChildClick(e, child.href, link.href)
                                }
                                className="block rounded-lg px-3 py-2 text-sm font-body text-muted-foreground transition-colors duration-200 hover:bg-muted/60 hover:text-accent"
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
                  <NavigationMenuLink asChild>
                    <Link
                      href={getNavHref(link.href, currentLocale)}
                      className="px-3.5 py-1.5 text-sm font-normal text-muted-foreground hover:text-accent transition-colors duration-300 font-body tracking-tight"
                    >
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
            <div className="px-4 py-6 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href || "home"}
                  href={getNavHref(link.href, currentLocale)}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-base font-normal text-muted-foreground hover:text-accent transition-colors duration-300 font-body"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-4 pt-5 border-t border-border space-y-4">
                <Button
                  variant="outline"
                  onClick={toggleAudio}
                  className="flex w-full items-center justify-center gap-2 h-10 rounded-full border border-accent/20 bg-card/80 font-body text-sm font-medium text-muted-foreground shadow-lg shadow-black/20 outline-none ring-1 ring-border backdrop-blur-xl transition-all duration-300 hover:border-accent/45 hover:bg-muted/90 hover:text-accent focus:border-accent/70 focus:ring-accent/25"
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
