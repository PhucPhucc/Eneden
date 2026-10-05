"use client";

import { XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { ChatMascot, type ChatMascotHandle } from "./ChatMascot";

const GREETING_DELAY_MS = 2500;
const GREETING_DISMISSED_KEY = "eneden-chat-greeting-dismissed";

interface ChatLauncherProps {
  open?: boolean;
  onClick: () => void;
}

export function ChatLauncher({ open = false, onClick }: ChatLauncherProps) {
  const t = useTranslations("chatbot");
  const [showGreeting, setShowGreeting] = useState(false);
  const mascotRef = useRef<ChatMascotHandle>(null);

  useEffect(() => {
    if (open || readGreetingDismissed()) return;

    const timer = window.setTimeout(
      () => setShowGreeting(true),
      GREETING_DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [open]);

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
        {showGreeting && !open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="fixed right-3 bottom-24 z-50 w-[min(16rem,calc(100vw-1.5rem))] origin-bottom-right sm:right-5 sm:bottom-30"
          >
            <div className="relative rounded-2xl rounded-br-md border border-border/70 bg-background/95 p-3 pr-8 text-sm leading-snug text-foreground shadow-xl backdrop-blur-xl pointer-coarse:backdrop-blur-none">
              <button
                type="button"
                onClick={handleOpen}
                className="text-left outline-none focus-visible:underline"
              >
                {t("greeting")}
              </button>
              <button
                type="button"
                onClick={dismissGreeting}
                aria-label={t("dismissGreeting")}
                title={t("dismissGreeting")}
                className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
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
            className="absolute top-3 right-3 size-3.5 rounded-full border-2 border-background bg-emerald-400"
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
