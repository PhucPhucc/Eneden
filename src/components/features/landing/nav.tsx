"use client";

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FocusEvent, useEffect, useRef, useState } from "react";

import {
  getLocalizedPath,
  hasLocale,
  type Locale,
  locales,
} from "@/i18n/config";
import { useLandingIntroStore } from "@/store/landingIntroStore";

import { DesktopMenu } from "./nav/DesktopMenu";
import {
  initialHeaderAutoHideState,
  nextHeaderAutoHideState,
} from "./nav/header-autohide";
import { MobileMenu } from "./nav/MobileMenu";
import type { LanguageOption, NavLink } from "./nav/types";
import { getNavHref } from "./nav/types";

interface NavProps {
  showProgress?: boolean;
  /** Hide the header until the landing intro hands its wordmark over. */
  introGate?: boolean;
  /**
   * Slide the header away while scrolling down and bring it back on scroll up
   * or near the end of the page. The progress bar then pins to the viewport.
   */
  autoHide?: boolean;
}

/** Fraction of the viewport height above the page end where the header stays. */
const END_ZONE_RATIO = 0.6;

export function Nav({
  showProgress = false,
  introGate = false,
  autoHide = false,
}: NavProps) {
  const tNav = useTranslations("nav");
  const tLang = useTranslations("language");
  const { scrollY, scrollYProgress } = useScroll();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathnameLocale = pathname.split("/")[1] ?? "";
  const currentLocale = hasLocale(pathnameLocale) ? pathnameLocale : "vi";
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const introPhase = useLandingIntroStore((state) => state.phase);
  const headerVisible = !introGate || introPhase !== "loading";
  const logoVisible = !introGate || introPhase === "done";
  const reduceMotion = !!useReducedMotion();
  const autoHideRef = useRef(initialHeaderAutoHideState);
  const [scrollHidden, setScrollHidden] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const autoHidden = autoHide && scrollHidden && !mobileOpen && !focusWithin;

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

  const languageOptions: LanguageOption[] = locales.map((locale) => ({
    locale: locale as Locale,
    label: tLang(locale as "vi" | "en"),
  }));

  const navLinks = tNav.raw("links") as NavLink[];

  function isLinkActive(link: NavLink) {
    const href = getNavHref(link.href, currentLocale);
    return link.href === ""
      ? pathname === href
      : pathname === href || pathname.startsWith(href + "/");
  }

  function scrollToSection(hash: string, parentHref: string) {
    const targetPath = getNavHref(parentHref, currentLocale);
    if (pathname !== targetPath) return false;
    const el = document.querySelector(hash);
    if (!el) return false;
    const navOffset = 96;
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
    if (!autoHide) return;

    const viewport = window.innerHeight;
    const maxScroll = document.documentElement.scrollHeight - viewport;
    autoHideRef.current = nextHeaderAutoHideState(autoHideRef.current, {
      scrollY: latest,
      distanceToEnd: maxScroll - latest,
      endZone: viewport * END_ZONE_RATIO,
    });
    setScrollHidden(autoHideRef.current.hidden);
  });

  function handleBlurCapture(e: FocusEvent<HTMLElement>) {
    const next = e.relatedTarget;
    if (!(next instanceof Node) || !e.currentTarget.contains(next)) {
      setFocusWithin(false);
    }
  }

  const progressFill = (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className="relative h-full w-full origin-left bg-gradient-to-r from-emerald-500 via-teal-400 via-amber-400 to-accent shadow-[0_0_10px_rgba(232,184,74,0.8),0_0_18px_rgba(16,185,129,0.5)]"
    >
      {/* Shimmer light overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />

      {/* Glowing lead tip bead */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 size-2 rounded-full bg-amber-300 shadow-[0_0_6px_#E8B84A,0_0_12px_#10B981] ring-1 ring-amber-200/60" />
    </motion.div>
  );

  return (
    <>
      {showProgress && autoHide && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: headerVisible ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-emerald-500/10"
        >
          {progressFill}
        </motion.div>
      )}
      <motion.header
        initial={introGate ? { opacity: 0 } : { y: -20, opacity: 0 }}
        animate={
          !headerVisible
            ? { opacity: 0 }
            : autoHidden
              ? { y: "-150%", opacity: 1 }
              : { y: 0, opacity: 1 }
        }
        transition={{
          duration: 0.8,
          ease: "easeOut",
          // The scroll-driven slide is snappier than the entrance fade.
          ...(autoHide && {
            y: {
              duration: reduceMotion ? 0 : autoHidden ? 0.35 : 0.45,
              ease: "easeOut",
            },
          }),
        }}
        onFocusCapture={() => setFocusWithin(true)}
        onBlurCapture={handleBlurCapture}
        className={`fixed left-1/2 -translate-x-1/2 z-50
        w-[calc(100%-2rem)] max-w-7xl
        rounded-2xl border border-border
        transition-[top,background-color,box-shadow,backdrop-filter] duration-500
        ${
          scrolled
            ? "top-3 bg-card/85 backdrop-blur-2xl shadow-lg shadow-black/20"
            : "top-4 bg-card/60 backdrop-blur-xl"
        }`}
      >
        {showProgress && !autoHide && (
          <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none z-20">
            <div className="absolute inset-x-0 bottom-0 h-[3.5px]">
              {/* Track background line */}
              <div className="absolute inset-0 bg-muted-foreground/10 dark:bg-emerald-500/10" />

              {/* Animated progress fill */}
              {progressFill}
            </div>
          </div>
        )}

        <DesktopMenu
          currentLocale={currentLocale as Locale}
          logoAlt={tNav("logoAlt")}
          logoVisible={logoVisible}
          navLinks={navLinks}
          pathname={pathname}
          isLinkActive={isLinkActive}
          handleChildClick={handleChildClick}
          isPlaying={isPlaying}
          toggleAudio={toggleAudio}
          languageLabel={tLang("label")}
          languageOptions={languageOptions}
          handleLocaleChange={handleLocaleChange}
        />

        <MobileMenu
          currentLocale={currentLocale as Locale}
          logoAlt={tNav("logoAlt")}
          logoVisible={logoVisible}
          navLinks={navLinks}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          isLinkActive={isLinkActive}
          isPlaying={isPlaying}
          toggleAudio={toggleAudio}
          languageLabel={tLang("label")}
          languageOptions={languageOptions}
          handleLocaleChange={handleLocaleChange}
          tNavLearn={tNav("learn")}
          tNavProtect={tNav("protect")}
          tNavCloseMenu={tNav("closeMenu")}
          tNavOpenMenu={tNav("openMenu")}
        />
      </motion.header>
    </>
  );
}
