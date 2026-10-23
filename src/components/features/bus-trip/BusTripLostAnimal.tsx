"use client";

import { HeartHandshakeIcon, MapIcon } from "lucide-react";
import { inView, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import Image from "@/components/ui/image";
import { busTripPath } from "@/data/bus-trip";
import { useBusTrip } from "@/lib/queries";
import { cn } from "@/lib/utils";

import { TRIP_FONTS } from "./trip-fonts";
import { TRIP_CARD, TRIP_SUBMIT } from "./trip-form";
import { useBusTripHunt } from "./use-bus-trip-hunt";

/**
 * End of an animal's page during the bus trip's stage 1. Once the player has
 * found this animal on the map and read down to here, it turns out to be lost
 * and asks to be taken home, which starts stage 2.
 */
export function BusTripLostAnimal({
  animalSlug,
  name,
  image,
  locale,
}: {
  animalSlug: string;
  name: string;
  /** Fallback when the event has no avatar or "lost" art for this species. */
  image: string;
  locale: string;
}) {
  const hunt = useBusTripHunt();
  const target =
    hunt.step !== "off" && hunt.progress?.animalSlug === animalSlug
      ? hunt.progress
      : null;
  if (!target) return null;
  return hunt.step === "searching" ? (
    <FindFirst name={name} locale={locale} />
  ) : (
    <LostPrompt
      eventCode={target.eventCode}
      animalSlug={animalSlug}
      name={name}
      image={image}
      locale={locale}
      onRescue={() => hunt.save({ rescued: true })}
    />
  );
}

/** Straight to the page without finding the "?" first: back to the map. */
function FindFirst({ name, locale }: { name: string; locale: string }) {
  const t = useTranslations("busTrip.hunt");
  return (
    <aside
      className={cn(
        TRIP_FONTS,
        TRIP_CARD,
        "mx-4 mb-12 flex flex-col items-center gap-3 p-5 text-center font-trip text-trip-earth sm:mx-auto sm:max-w-md",
      )}
    >
      <p className="font-trip-display text-xl leading-tight font-bold">
        {t("findFirstTitle", { name })}
      </p>
      <p className="text-[15px] text-trip-earth/85">{t("findFirstBody")}</p>
      <Link href={`/${locale}/map`} className={TRIP_SUBMIT}>
        <MapIcon aria-hidden className="size-5" />
        {t("toMap")}
      </Link>
    </aside>
  );
}

function LostPrompt({
  eventCode,
  animalSlug,
  name,
  image,
  locale,
  onRescue,
}: {
  eventCode: string;
  animalSlug: string;
  name: string;
  image: string;
  locale: string;
  onRescue: () => void;
}) {
  const t = useTranslations("busTrip.hunt");
  const reduced = useReducedMotion();
  const router = useRouter();
  const sentinel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const trip = useBusTrip(eventCode);
  const sprites = trip.data?.species.find(
    (entry) => entry.animalSlug === animalSlug,
  )?.sprites;
  const portrait = sprites?.avatar ?? sprites?.wrongWay ?? image;

  // Every time the reader reaches the very end; "Later" waits for the next.
  useEffect(() => {
    const element = sentinel.current;
    if (!element) return;
    return inView(
      element,
      () => {
        setOpen(true);
        // Returning a leave handler keeps the observer watching for the next visit.
        return () => {};
      },
      { amount: "all" },
    );
  }, []);

  const rescue = () => {
    onRescue();
    router.push(busTripPath(locale, eventCode));
  };

  return (
    <>
      <div ref={sentinel} aria-hidden className="h-px" />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className={cn(
            TRIP_FONTS,
            // Pinned high on phones: the unlock toasts for reading the page
            // land at the bottom at the same moment.
            "max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto rounded-[28px] max-sm:top-[max(1rem,env(safe-area-inset-top))] max-sm:translate-y-0 [@media(max-height:760px)]:gap-3 border-[1.5px] border-trip-earth/70 bg-trip-card p-6 text-center font-trip text-trip-earth",
          )}
        >
          <motion.div
            className="relative mx-auto size-40 [@media(max-height:760px)]:size-28"
            initial={
              reduced ? false : { scale: 0.4, rotate: -14, y: 40, opacity: 0 }
            }
            animate={
              reduced
                ? { opacity: 1 }
                : { scale: 1, rotate: [0, -6, 6, -4, 0], y: 0, opacity: 1 }
            }
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 12,
              rotate: { duration: 0.9, delay: 0.25 },
            }}
          >
            <span className="absolute inset-0 overflow-hidden rounded-full border-[1.5px] border-trip-earth/20 bg-trip-mint">
              <Image
                src={portrait}
                alt=""
                fill
                sizes="160px"
                className="object-cover"
              />
            </span>
            <motion.span
              aria-hidden
              className="absolute -top-2 -right-1 grid size-11 place-items-center rounded-full bg-trip-sun font-trip-display text-2xl font-bold text-trip-earth shadow-trip-soft ring-4 ring-trip-card"
              animate={reduced ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 1.1, repeat: Infinity }}
            >
              {t("lostMark")}
            </motion.span>
          </motion.div>
          <DialogTitle className="font-trip-display text-2xl leading-tight font-bold text-balance">
            {t("lostTitle", { name })}
          </DialogTitle>
          <DialogDescription className="text-[15px] leading-relaxed text-trip-earth/85">
            {t("lostBody", { name })}
          </DialogDescription>
          <div className="flex flex-col gap-2">
            <button type="button" onClick={rescue} className={TRIP_SUBMIT}>
              <HeartHandshakeIcon aria-hidden className="size-5" />
              {t("lostAccept")}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="min-h-11 rounded-full text-sm font-semibold text-trip-muted hover:text-trip-earth"
            >
              {t("lostLater")}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
