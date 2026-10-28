"use client";

import { BookOpen, Gamepad2, House, PawPrint, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { getImageProps } from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Tooltip } from "radix-ui";
import { useMemo, useRef, useState } from "react";
import { Marker } from "react-simple-maps";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Image from "@/components/ui/image";
import { COARSE_POINTER_QUERY, useMediaQuery } from "@/hooks/use-media-query";
import type { Locale } from "@/i18n/config";
import { cloudinaryLoader, isCloudinaryImageUrl } from "@/lib/cloudinary";
import { hasProgressEvent, progressKeys } from "@/lib/gamification";
import { localize } from "@/lib/locale-text";
import type { DiscoveryPin } from "@/lib/map-discovery";
import { useMapStore } from "@/store/mapStore";
import { useUserStore, useUserStoreHydrated } from "@/store/userStore";

/** Staggers the idle bob so the clues don't move in lockstep. */
const BOB_DELAYS = [
  "[animation-delay:0s]",
  "[animation-delay:-0.7s]",
  "[animation-delay:-1.4s]",
  "[animation-delay:-2.1s]",
];

/** Large portrait for the discovery dialog (rendered outside the map SVG). */
function AnimalPortrait({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <span className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-card text-primary shadow-[0_3px_0_oklch(0.45_0.1_150)]">
      {!loaded && <PawPrint aria-hidden className="size-10" />}
      {src && !failed ? (
        <Image
          src={src}
          alt=""
          width={96}
          height={96}
          className={`absolute inset-0 size-full object-cover ${loaded ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
    </span>
  );
}

const PORTRAIT_CLIP_ID = "discovery-pin-portrait-clip";
const PORTRAIT_RADIUS = 18;

/** Map-marker portrait drawn as SVG so Safari keeps it inside the map transform. */
function SvgPortrait({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const inner = PORTRAIT_RADIUS - 3;
  // SVG <image> cannot use next/image, but it can still load the resized copy
  // (from Cloudinary or the image optimizer) instead of the full-size original.
  const resized = src
    ? getImageProps({
        src,
        alt: "",
        width: 96,
        height: 96,
        loader: isCloudinaryImageUrl(src) ? cloudinaryLoader : undefined,
      }).props.src
    : "";
  return (
    <g aria-hidden>
      <circle
        cy={3}
        r={PORTRAIT_RADIUS}
        className="fill-[oklch(0.45_0.1_150)]"
      />
      <circle r={PORTRAIT_RADIUS} className="fill-white" />
      <circle r={inner} className="fill-card" />
      {!loaded && (
        <PawPrint
          x={-10}
          y={-10}
          width={20}
          height={20}
          className="text-primary"
        />
      )}
      {src && !failed ? (
        <image
          href={resized}
          x={-inner}
          y={-inner}
          width={inner * 2}
          height={inner * 2}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${PORTRAIT_CLIP_ID})`}
          className={loaded ? "opacity-100" : "opacity-0"}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
    </g>
  );
}

/** The bus trip's stage 1 search for one animal across the "?" pins. */
export interface DiscoveryHunt {
  targetSlug: string;
  targetName: string;
  /** The event's avatar for the animal, when the CMS has one. */
  targetImage?: string;
  /** Pin that glows once the player has earned the hint. */
  hintPinId?: string;
  onFound: () => void;
  onMiss: () => void;
}

export function AnimalDiscoveryLayer({
  pins,
  locale,
  hunt,
}: {
  pins: DiscoveryPin[];
  locale: Locale;
  hunt?: DiscoveryHunt;
}) {
  const t = useTranslations("map.discovery");
  const tHunt = useTranslations("busTrip.hunt");
  const reducedMotion = useReducedMotion();
  // Touch screens have no hover: a tooltip there only opens by focus and then
  // sits over the map until the next tap.
  const coarsePointer = useMediaQuery(COARSE_POINTER_QUERY);
  const hydrated = useUserStoreHydrated();
  const events = useUserStore((state) => state.events);
  const discoverAnimal = useUserStore((state) => state.discoverAnimal);
  const found = useMemo(() => new Set(events), [events]);
  const closePanels = useMapStore((state) => state.setRegionSheetOpen);
  const [selection, setSelection] = useState<{
    id: string;
    first: boolean;
  } | null>(null);
  const triggerRef = useRef<Element | null>(null);
  // Focus goes back to the pin only for keyboard users; after a tap it would
  // open the pin's tooltip and leave it stuck over the map.
  const viaKeyboardRef = useRef(false);
  const active = pins.find((pin) => pin.id === selection?.id);
  const animalName = active && localize(active.animal, "name", locale);

  const selectPin = (
    pin: DiscoveryPin,
    unlocked: boolean,
    trigger: Element,
    viaKeyboard: boolean,
  ) => {
    triggerRef.current = trigger;
    viaKeyboardRef.current = viaKeyboard;
    closePanels(false);
    discoverAnimal({
      animalSlug: pin.animal.slug,
      regionSlug: pin.regionSlug,
      name: { vi: pin.animal.nameVi, en: pin.animal.nameEn },
    });
    setSelection({ id: pin.id, first: !unlocked });
    if (hunt) {
      if (pin.animal.slug === hunt.targetSlug) hunt.onFound();
      else hunt.onMiss();
    }
  };
  const isTarget = !!hunt && active?.animal.slug === hunt.targetSlug;
  const portrait =
    (isTarget ? hunt?.targetImage : undefined) ??
    active?.animal.heroImage ??
    "";

  if (!hydrated) return null;

  return (
    <Tooltip.Provider delayDuration={250}>
      <defs>
        <clipPath id={PORTRAIT_CLIP_ID} clipPathUnits="objectBoundingBox">
          <circle cx={0.5} cy={0.5} r={0.5} />
        </clipPath>
      </defs>
      {pins.map((pin, index) => {
        const unlocked = hasProgressEvent(found, () =>
          progressKeys.discover(pin.animal.slug, pin.regionSlug),
        );
        const name = localize(pin.animal, "name", locale);
        const region = localize(pin, "regionName", locale);
        const label = unlocked
          ? t("unlockedPin", { name, region })
          : t("mysteryPin", { region });
        return (
          <Tooltip.Root key={pin.id} open={coarsePointer ? false : undefined}>
            <Marker coordinates={pin.coordinates}>
              {/* Native SVG, not foreignObject: WebKit drops animated HTML inside SVG. */}
              <Tooltip.Trigger asChild>
                <motion.g
                  role="button"
                  tabIndex={0}
                  data-discovery-pin={pin.id}
                  data-unlocked={unlocked}
                  aria-label={label}
                  className="group cursor-pointer touch-manipulation outline-none"
                  whileHover={
                    reducedMotion ? undefined : { y: -2, scale: 1.08 }
                  }
                  whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                  transition={{ duration: 0.15 }}
                  onPointerDown={(event) => event.stopPropagation()}
                  onMouseDown={(event) => event.stopPropagation()}
                  onTouchStart={(event) => event.stopPropagation()}
                  onDoubleClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    selectPin(pin, unlocked, event.currentTarget, true);
                  }}
                  onClick={(event) => {
                    event.stopPropagation();
                    selectPin(pin, unlocked, event.currentTarget, false);
                  }}
                >
                  <circle r={22} fill="transparent" />
                  {pin.id === hunt?.hintPinId && (
                    <circle
                      aria-hidden
                      r={24}
                      className="origin-center fill-[oklch(0.87_0.15_88/0.4)] stroke-[oklch(0.62_0.13_65)] stroke-[3] [transform-box:fill-box] motion-safe:animate-ping"
                    />
                  )}
                  <circle
                    aria-hidden
                    r={21}
                    className="fill-none stroke-accent stroke-2 opacity-0 group-focus-visible:opacity-100"
                  />
                  {unlocked ? (
                    <g
                      key="unlocked"
                      className={`pointer-events-none motion-safe:animate-bob ${BOB_DELAYS[index % BOB_DELAYS.length]}`}
                    >
                      <SvgPortrait
                        key={pin.animal.heroImage}
                        src={pin.animal.heroImage}
                      />
                      <circle
                        aria-hidden
                        cx={13}
                        cy={13}
                        r={5}
                        className="fill-accent stroke-white stroke-2"
                      />
                    </g>
                  ) : (
                    <motion.g
                      key="mystery"
                      initial={
                        reducedMotion ? false : { opacity: 0, scale: 0.8 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      className="pointer-events-none"
                    >
                      <circle aria-hidden r={20} className="fill-white/45" />
                      <g
                        className={`motion-safe:animate-bob ${BOB_DELAYS[index % BOB_DELAYS.length]}`}
                      >
                        <circle
                          aria-hidden
                          cy={3}
                          r={16}
                          className="fill-[oklch(0.62_0.13_65)]"
                        />
                        <circle
                          aria-hidden
                          r={15}
                          className="fill-[oklch(0.87_0.15_88)] stroke-white stroke-2"
                        />
                        <text
                          aria-hidden
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="fill-[oklch(0.42_0.1_60)] font-cute text-lg font-extrabold select-none"
                        >
                          {t("mystery")}
                        </text>
                      </g>
                    </motion.g>
                  )}
                </motion.g>
              </Tooltip.Trigger>
            </Marker>
            <Tooltip.Portal>
              <Tooltip.Content
                side="top"
                sideOffset={6}
                className="pointer-events-none z-40 max-w-56 rounded-lg border border-border bg-popover px-3 py-2 text-center text-xs text-popover-foreground shadow-md"
              >
                {label}
                <Tooltip.Arrow className="fill-popover" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        );
      })}
      <Dialog
        open={!!active}
        onOpenChange={(open) => {
          if (!open) setSelection(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          overlayClassName={
            reducedMotion
              ? "data-open:animate-none data-closed:animate-none"
              : undefined
          }
          className={`max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto rounded-3xl border-primary/30 p-6 text-center ${reducedMotion ? "data-open:animate-none data-closed:animate-none" : ""}`}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (
              viaKeyboardRef.current &&
              triggerRef.current instanceof SVGElement
            )
              triggerRef.current.focus();
          }}
        >
          {active && animalName ? (
            <>
              <motion.div
                key={active.id}
                initial={
                  reducedMotion || !selection?.first
                    ? false
                    : { scale: 0.7, opacity: 0 }
                }
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 230, damping: 16 }}
                className="relative mx-auto"
              >
                <AnimalPortrait key={portrait} src={portrait} />
                <Sparkles
                  aria-hidden
                  className="absolute -top-1 -right-3 size-7 text-primary"
                />
              </motion.div>
              <DialogHeader className="gap-3">
                <p className="text-xs font-semibold tracking-wide text-primary">
                  {localize(active, "regionName", locale)}
                </p>
                <DialogTitle className="text-2xl font-bold">
                  {isTarget
                    ? tHunt("foundTitle", { name: animalName })
                    : t(selection?.first ? "found" : "rediscover", {
                        name: animalName,
                      })}
                </DialogTitle>
                <DialogDescription>
                  {isTarget
                    ? tHunt("foundBody", { name: animalName })
                    : t("question", { name: animalName })}
                </DialogDescription>
                {hunt && !isTarget && (
                  <p className="rounded-xl bg-accent/15 px-3 py-2 text-sm font-semibold">
                    {tHunt("notTarget", { name: hunt.targetName })}
                  </p>
                )}
              </DialogHeader>
              <div className="flex flex-col gap-3">
                {isTarget ? (
                  <Button asChild className="min-h-11 w-full whitespace-normal">
                    <Link href={`/${locale}/animal/${active.animal.slug}`}>
                      <House aria-hidden />
                      {tHunt("takeHome", { name: animalName })}
                    </Link>
                  </Button>
                ) : active.animal.hasPlayableGames ? (
                  <Button asChild className="min-h-11 w-full whitespace-normal">
                    <Link href={`/${locale}/animal/${active.animal.slug}/game`}>
                      <Gamepad2 aria-hidden />
                      {t("playGame")}
                    </Link>
                  </Button>
                ) : (
                  <Button
                    disabled
                    className="min-h-11 w-full whitespace-normal"
                  >
                    <Gamepad2 aria-hidden />
                    {t("gameSoon")}
                  </Button>
                )}
                {!isTarget && (
                  <Button asChild variant="outline" className="min-h-11 w-full">
                    <Link href={`/${locale}/animal/${active.animal.slug}`}>
                      <BookOpen aria-hidden />
                      {t("basicInfo")}
                    </Link>
                  </Button>
                )}
                {/* Found it: the only way on is to take it home. */}
                {!isTarget && (
                  <Button
                    variant="ghost"
                    className="min-h-11"
                    onClick={() => setSelection(null)}
                  >
                    {t("later")}
                  </Button>
                )}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Tooltip.Provider>
  );
}
