"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

export const CHAT_MASCOT_SRC =
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1783958313/mascot_thinking.png";

interface ChatLauncherProps {
  open?: boolean;
  onClick: () => void;
}

export function ChatLauncher({ open = false, onClick }: ChatLauncherProps) {
  const t = useTranslations("chatbot");

  return (
    <button
      type="button"
      onClick={onClick}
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
      <Image
        src={CHAT_MASCOT_SRC}
        alt=""
        fill
        sizes="96px"
        className="object-contain drop-shadow-xl transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105 group-active:scale-95"
      />
      {!open && (
        <span
          aria-hidden="true"
          className="absolute top-3 right-3 size-3.5 rounded-full border-2 border-background bg-emerald-400"
        />
      )}
    </button>
  );
}
