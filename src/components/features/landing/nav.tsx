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

import { INK_SHADOW } from "@/components/ui/journal";
import { COARSE_POINTER_QUERY } from "@/hooks/use-media-query";
import {
  getLocalizedPath,
  hasLocale,
  type Locale,
  locales,
} from "@/i18n/config";
import { cn } from "@/lib/utils";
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
  /**
   * `paper` draws the header as an inked paper strip for the field-journal
   * pages; `glass` (default) suits the dark landing scene.
   */
  tone?: "glass" | "paper";
  /**
   * Id of a kraft-paper section; once it slides under the header, a glass
   * header turns to paper too (the landing's closing notebook).
   */
  paperFrom?: string;
}

/** Bottom edge of the floating header, in px from the viewport top. */
const HEADER_BOTTOM = 80;

/** Fraction of the viewport height above the page end where the header stays. */
const END_ZONE_RATIO = 0.6;

export function Nav({
  showProgress = false,
  introGate = false,
  autoHide = false,
  tone = "glass",
  paperFrom,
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
  const [overPaper, setOverPaper] = useState(false);
  const paper = tone === "paper" || overPaper;
  const [focusWithin, setFocusWithin] = useState(false);
  const autoHidden = autoHide && scrollHidden && !mobileOpen && !focusWithin;

  // Music is on by default on desktop, but the track is only requested after
  // the page has finished loading so it never competes with page assets.
  // Browsers that block autoplay start it on the visitor's first interaction
  // instead. Phones start muted: the track is 0.6–1.2 MB on mobile data and
  // would begin downloading just as the visitor starts scrolling.
  const userPausedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const startsMuted = window.matchMedia(COARSE_POINTER_QUERY).matches;
    const gestureEvents = ["pointerdown", "keydown", "touchstart"] as const;

    const startOnGesture = (event: Event) => {
      // The music button handles its own click; starting here as well would
      // make that click immediately pause the track again.
      if (
        event.target instanceof Element &&
        event.target.closest("[data-music-toggle]")
      ) {
        return;
      }
      removeGestureListeners();
      if (!cancelled && !userPausedRef.current) void playAudio();
    };
    const removeGestureListeners = () => {
      for (const event of gestureEvents) {
        window.removeEventListener(event, startOnGesture);
      }
    };

    const tryAutoplay = async () => {
      if (cancelled || startsMuted || userPausedRef.current) return;
      const started = await playAudio();
      if (!started && !cancelled) {
        for (const event of gestureEvents) {
          window.addEventListener(event, startOnGesture);
        }
      }
    };

    let idleHandle: number | undefined;
    const scheduleAutoplay = () => {
      idleHandle = window.setTimeout(() => void tryAutoplay(), 0);
    };

    if (document.readyState === "complete") {
      scheduleAutoplay();
    } else {
      window.addEventListener("load", scheduleAutoplay, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", scheduleAutoplay);
      window.clearTimeout(idleHandle);
      removeGestureListeners();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute("src");
        audioRef.current = null;
      }
    };
    // playAudio only touches refs and state setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function getAudio() {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = "none";
      audio.loop = true;
      audio.volume = 0.3;
      // Opus is ~600 KB; MP3 is the fallback for browsers without Opus.
      audio.src = audio.canPlayType('audio/webm; codecs="opus"')
        ? "/Balance.webm"
        : "/Balance.mp3";
      audioRef.current = audio;
    }
    return audioRef.current;
  }

  async function playAudio() {
    try {
      await getAudio().play();
      setIsPlaying(true);
      return true;
    } catch {
      setIsPlaying(false);
      return false;
    }
  }

  const toggleAudio = () => {
    if (isPlaying && audioRef.current) {
      userPausedRef.current = true;
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    userPausedRef.current = false;
    void playAudio();
  };

  const languageOptions: LanguageOption[] = locales.map((locale) => ({
    locale: locale as Locale,
    label: tLang(locale as "vi" | "en"),
  }));

  const navLinks = tNav.raw("links") as NavLink[];
  const musicLabel = isPlaying ? tNav("musicOff") : tNav("musicOn");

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
    if (paperFrom) {
      const section = document.getElementById(paperFrom);
      setOverPaper(
        !!section && section.getBoundingClientRect().top < HEADER_BOTTOM,
      );
    }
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
      className="relative h-full w-full origin-left rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-accent shadow-[0_0_10px_rgba(232,184,74,0.6)]"
    />
  );

  return (
    <>
      {showProgress && autoHide && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: headerVisible ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-foreground/[0.04]"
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
        className={cn(
          "fixed left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-7xl -translate-x-1/2 rounded-3xl border transition-[top,background-color,border-color,box-shadow] duration-500 lg:w-[calc(100%-2rem)] lg:rounded-full",
          scrolled || mobileOpen ? "top-3" : "top-4",
          paper
            ? // An inked paper strip; `light` re-opens the light theme when
              // it sits inside the dark landing page.
              cn(
                "light border-2 border-ink bg-paper-card text-ink",
                INK_SHADOW.md,
              )
            : cn(
                // Touch GPUs re-blur the live 3D scene every frame, so they
                // get a denser tint instead of the glass.
                "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl backdrop-saturate-150 pointer-coarse:backdrop-blur-none pointer-coarse:backdrop-saturate-100",
                scrolled || mobileOpen
                  ? "border-foreground/10 bg-background/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_40px_-12px_rgba(0,0,0,0.6)] pointer-coarse:bg-background/95"
                  : "border-foreground/[0.07] bg-background/45 pointer-coarse:bg-background/70",
              ),
        )}
      >
        {showProgress && !autoHide && (
          <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]">
            <div className="absolute inset-x-6 bottom-0 h-[2px] lg:inset-x-10">
              <div className="absolute inset-0 rounded-full bg-foreground/[0.06]" />
              {progressFill}
            </div>
          </div>
        )}

        <DesktopMenu
          currentLocale={currentLocale as Locale}
          navLabel={tNav("mainLabel")}
          logoAlt={tNav("logoAlt")}
          logoVisible={logoVisible}
          paper={paper}
          navLinks={navLinks}
          pathname={pathname}
          isLinkActive={isLinkActive}
          handleChildClick={handleChildClick}
          isPlaying={isPlaying}
          toggleAudio={toggleAudio}
          musicLabel={musicLabel}
          ctaLabel={tNav("protect")}
          languageLabel={tLang("label")}
          languageOptions={languageOptions}
          handleLocaleChange={handleLocaleChange}
        />

        <MobileMenu
          currentLocale={currentLocale as Locale}
          navLabel={tNav("mainLabel")}
          logoAlt={tNav("logoAlt")}
          logoVisible={logoVisible}
          paper={paper}
          navLinks={navLinks}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          isLinkActive={isLinkActive}
          handleChildClick={handleChildClick}
          isPlaying={isPlaying}
          toggleAudio={toggleAudio}
          musicLabel={musicLabel}
          ctaLabel={tNav("protect")}
          languageLabel={tLang("label")}
          languageOptions={languageOptions}
          handleLocaleChange={handleLocaleChange}
          openMenuLabel={tNav("openMenu")}
          closeMenuLabel={tNav("closeMenu")}
          toggleSectionsLabel={(label) => tNav("toggleSections", { label })}
        />
      </motion.header>
    </>
  );
}
