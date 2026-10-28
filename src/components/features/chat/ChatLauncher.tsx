"use client";

import { XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { useBusTripHunt } from "@/components/features/bus-trip/use-bus-trip-hunt";
import { INK_SHADOW, stickerIconButton, Tape } from "@/components/ui/journal";
import { cn } from "@/lib/utils";

import { ChatMascot, type ChatMascotHandle } from "./ChatMascot";

const GREETING_DELAY_MS = 2500;
/** On phones the bubble covers the page, so it tucks itself away. */
const GREETING_PHONE_MS = 8000;
const PHONE_QUERY = "(max-width: 639px)";
const GREETING_DISMISSED_KEY = "eneden-chat-greeting-dismissed";

interface ChatLauncherProps {
  open?: boolean;
  onClick: () => void;
}

export function ChatLauncher({ open = false, onClick }: ChatLauncherProps) {
  const t = useTranslations("chatbot");
  const [showGreeting, setShowGreeting] = useState(false);
  const mascotRef = useRef<ChatMascotHandle>(null);
  // On a bus trip mission the bubble would sit on the map's southern "?" pins.
  const hunting = useBusTripHunt().step !== "off";

  useEffect(() => {
    if (open || hunting || readGreetingDismissed()) return;

    const timer = window.setTimeout(
      () => setShowGreeting(true),
      GREETING_DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [open, hunting]);

  useEffect(() => {
    if (!showGreeting || !window.matchMedia(PHONE_QUERY).matches) return;

    const timer = window.setTimeout(() => {
      setShowGreeting(false);
      writeGreetingDismissed();
    }, GREETING_PHONE_MS);
    return () => window.clearTimeout(timer);
  }, [showGreeting]);

  const dismissGreeting = () => {
    setShowGreeting(false);
    writeGreetingDismissed();
  };

  const handleOpen = () => {
    dismissGreeting();
    mascotRef.current?.boop();
    onClick();
  };

  return (
    <>
      <AnimatePresence>
        {showGreeting && !open && !hunting && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.9, rotate: 0 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: -2 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="light fixed right-3 bottom-24 z-50 w-[min(16rem,calc(100vw-1.5rem))] origin-bottom-right sm:right-5 sm:bottom-30"
          >
            <div
              className={cn(
                "relative rounded-2xl rounded-br-md border-2 border-ink bg-paper-card p-3 pr-10 text-ink",
                INK_SHADOW.sm,
              )}
            >
              <Tape size="sm" className="-top-2.5 left-6 -rotate-6" />
              <button
                type="button"
                onClick={handleOpen}
                className="text-left font-cute text-base leading-snug outline-none focus-visible:underline"
              >
                {t("greeting")}
              </button>
              <button
                type="button"
                onClick={dismissGreeting}
                aria-label={t("dismissGreeting")}
                title={t("dismissGreeting")}
                className={cn(
                  stickerIconButton({ raised: false }),
                  "absolute top-1.5 right-1.5 size-7 border-transparent bg-transparent hover:border-ink",
                )}
              >
                <XIcon className="size-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={handleOpen}
        aria-label={open ? t("close") : t("open")}
        aria-expanded={open}
        className={cn(
          "group fixed right-3 bottom-3 z-50 flex size-20 items-center justify-center rounded-full outline-none sm:right-5 sm:bottom-5 sm:size-24",
          "focus-visible:ring-4 focus-visible:ring-primary/40",
          open && "max-sm:hidden",
        )}
      >
        {!open && (
          <span
            aria-hidden="true"
            className="absolute inset-3 animate-ping rounded-full bg-primary/25 motion-reduce:hidden"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute inset-2 rounded-full bg-primary/15 blur-xl transition-opacity group-hover:opacity-100 sm:opacity-70"
        />
        <ChatMascot
          ref={mascotRef}
          className="size-full drop-shadow-xl transition-transform duration-300 group-hover:-translate-y-1"
        />
        {!open && (
          <span
            aria-hidden="true"
            className="absolute top-3 right-3 size-4 rounded-full border-2 border-ink bg-primary"
          />
        )}
      </button>
    </>
  );
}

function readGreetingDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(GREETING_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function writeGreetingDismissed() {
  try {
    window.sessionStorage.setItem(GREETING_DISMISSED_KEY, "1");
  } catch {
    // Storage can be unavailable (private mode); the greeting just reappears.
  }
}
