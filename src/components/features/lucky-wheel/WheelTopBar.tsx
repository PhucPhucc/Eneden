"use client";

import { ArrowLeft, Maximize, Minimize } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

import { PrizeHistory } from "./PrizeHistory";
import { WHEEL_PILL } from "./wheel-styles";

const noSubscription = () => () => {};

function subscribeFullscreen(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
}

/** Hides the browser chrome on the booth screen; absent where unsupported. */
function FullscreenToggle() {
  const t = useTranslations("luckyWheel");
  const supported = useSyncExternalStore(
    noSubscription,
    () => document.fullscreenEnabled,
    () => false,
  );
  const active = useSyncExternalStore(
    subscribeFullscreen,
    () => document.fullscreenElement !== null,
    () => false,
  );

  if (!supported) return null;

  const toggle = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen().catch(() => {});
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={active ? t("exitFullscreen") : t("enterFullscreen")}
      className={cn(WHEEL_PILL, "px-0")}
    >
      {active ? (
        <Minimize className="size-5" aria-hidden />
      ) : (
        <Maximize className="size-5" aria-hidden />
      )}
    </button>
  );
}

/** "Quay lại" on the left; prize history and full screen on the right. */
export function WheelTopBar() {
  const t = useTranslations("luckyWheel");
  const locale = useLocale();

  return (
    <nav className="flex items-center justify-between gap-4">
      <Link href={`/${locale}`} className={WHEEL_PILL}>
        <ArrowLeft className="size-5" aria-hidden />
        {t("back")}
      </Link>
      <div className="flex items-center gap-2">
        <PrizeHistory />
        <FullscreenToggle />
      </div>
    </nav>
  );
}
