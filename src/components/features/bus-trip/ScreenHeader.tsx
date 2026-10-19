import {
  ExpandIcon,
  LeafIcon,
  ShrinkIcon,
  Volume2Icon,
  VolumeXIcon,
  WifiOffIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import Image from "@/components/ui/image";
import { BUS_TRIP_BUS_SIDE } from "@/data/bus-trip";

const ROUND_BUTTON =
  "grid size-14 place-items-center rounded-full bg-trip-card text-trip-forest shadow-trip ring-1 ring-trip-earth/10 transition duration-200 hover:-translate-y-0.5 hover:bg-trip-sun hover:shadow-trip-lift focus-visible:ring-4 focus-visible:ring-trip-leaf focus-visible:outline-none active:translate-y-0";

/** Title, arrival count and the sound and fullscreen controls. */
export function ScreenHeader({
  eventName,
  count,
  offline,
  muted,
  onToggleSound,
}: {
  eventName: string;
  count: number;
  offline: boolean;
  muted: boolean;
  onToggleSound: () => void;
}) {
  const t = useTranslations("busTrip.screen");
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement !== null);
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void document.documentElement.requestFullscreen?.();
  };

  return (
    <header className="relative flex flex-wrap items-center gap-x-5 gap-y-3">
      <span className="relative grid size-18 shrink-0 place-items-center rounded-full bg-trip-sun shadow-trip ring-4 ring-trip-card">
        <Image
          src={BUS_TRIP_BUS_SIDE.src}
          alt=""
          width={BUS_TRIP_BUS_SIDE.width}
          height={BUS_TRIP_BUS_SIDE.height}
          sizes="96px"
          priority
          className="w-20 max-w-none -translate-x-1 drop-shadow-sm"
        />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-bold tracking-[0.18em] text-trip-leaf uppercase">
          {eventName}
        </p>
        <h1 className="font-trip-display text-5xl leading-[1.05] font-extrabold text-trip-forest">
          {t("title")}
        </h1>
        <p className="mt-0.5 text-lg font-medium text-trip-earth/80">
          {t("tagline")}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-3">
        {offline && (
          <p className="flex items-center gap-2 rounded-full bg-trip-berry px-4 py-2 text-base font-semibold text-white shadow-trip">
            <WifiOffIcon aria-hidden className="size-5" />
            {t("offline")}
          </p>
        )}
        <p className="flex items-center gap-3 rounded-full bg-trip-forest py-2 pr-6 pl-2 text-trip-cream shadow-trip">
          <span className="grid size-11 place-items-center rounded-full bg-trip-leaf text-trip-sun">
            <LeafIcon aria-hidden className="size-6" />
          </span>
          <span className="text-2xl font-bold tabular-nums">
            {t("count", { count })}
          </span>
        </p>
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={muted ? t("unmute") : t("mute")}
          className={ROUND_BUTTON}
        >
          {muted ? (
            <VolumeXIcon aria-hidden className="size-6" />
          ) : (
            <Volume2Icon aria-hidden className="size-6" />
          )}
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? t("exitFullscreen") : t("fullscreen")}
          className={ROUND_BUTTON}
        >
          {fullscreen ? (
            <ShrinkIcon aria-hidden className="size-6" />
          ) : (
            <ExpandIcon aria-hidden className="size-6" />
          )}
        </button>
      </div>
    </header>
  );
}
