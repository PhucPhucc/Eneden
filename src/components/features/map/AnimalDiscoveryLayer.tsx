"use client";

import { BookOpen, Gamepad2, PawPrint, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Tooltip } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { Marker } from "react-simple-maps";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Locale } from "@/i18n/config";
import type { DiscoveryPin } from "@/lib/map-discovery";
import { useDiscoveryStore } from "@/store/discoveryStore";
import { useMapStore } from "@/store/mapStore";

function AnimalPortrait({
  src,
  large = false,
}: {
  src: string;
  large?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-card text-primary shadow-[0_4px_10px_rgba(20,50,20,0.35)] ring-2 ring-primary ${large ? "size-24" : "size-9"}`}
    >
      {!loaded && (
        <PawPrint aria-hidden className={large ? "size-10" : "size-5"} />
      )}
      {src && !failed ? (
        // Native image keeps the existing catalog image URL intact in the SVG marker.

        <img
          src={src}
          alt=""
          className={`absolute inset-0 size-full object-cover ${loaded ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
    </span>
  );
}

export function AnimalDiscoveryLayer({
  pins,
  locale,
  disabled,
}: {
  pins: DiscoveryPin[];
  locale: Locale;
  disabled: boolean;
}) {
  const t = useTranslations("map.discovery");
  const reducedMotion = useReducedMotion();
  const hydrated = useDiscoveryStore((state) => state.hydrated);
  const ids = useDiscoveryStore((state) => state.discoveredIds);
  const hydrate = useDiscoveryStore((state) => state.hydrate);
  const discover = useDiscoveryStore((state) => state.discover);
  const storageAvailable = useDiscoveryStore((state) => state.storageAvailable);
  const closePanels = useMapStore((state) => state.setRegionSheetOpen);
  const [selection, setSelection] = useState<{
    id: string;
    first: boolean;
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const active = pins.find((pin) => pin.id === selection?.id);
  const animalName =
    active && (locale === "vi" ? active.animal.nameVi : active.animal.nameEn);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  if (!hydrated) return null;

  return (
    <Tooltip.Provider delayDuration={250}>
      {pins.map((pin) => {
        const unlocked = ids.includes(pin.id);
        const name = locale === "vi" ? pin.animal.nameVi : pin.animal.nameEn;
        const region = locale === "vi" ? pin.regionNameVi : pin.regionNameEn;
        const label = unlocked
          ? t("unlockedPin", { name, region })
          : t("mysteryPin", { region });
        return (
          <Tooltip.Root key={pin.id}>
            <Marker coordinates={pin.coordinates}>
              <foreignObject
                x={-22}
                y={-22}
                width={44}
                height={44}
                className="overflow-visible"
              >
                <Tooltip.Trigger asChild>
                  <motion.button
                    type="button"
                    data-discovery-pin={pin.id}
                    data-unlocked={unlocked}
                    aria-label={label}
                    disabled={disabled}
                    className="flex size-11 cursor-pointer touch-manipulation items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-wait"
                    whileHover={
                      reducedMotion ? undefined : { y: -2, scale: 1.08 }
                    }
                    whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                    transition={{ duration: 0.15 }}
                    onPointerDown={(event) => event.stopPropagation()}
                    onMouseDown={(event) => event.stopPropagation()}
                    onTouchStart={(event) => event.stopPropagation()}
                    onDoubleClick={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation();
                      triggerRef.current = event.currentTarget;
                      closePanels(false);
                      discover(pin.id);
                      setSelection({ id: pin.id, first: !unlocked });
                    }}
                  >
                    {unlocked ? (
                      <motion.span
                        key="unlocked"
                        initial={false}
                        animate={{ x: 0 }}
                        whileInView={
                          reducedMotion || active
                            ? { x: 0 }
                            : { x: [-2, 2, -2] }
                        }
                        transition={{
                          duration: 3.5,
                          repeat: reducedMotion || active ? 0 : Infinity,
                          ease: "easeInOut",
                        }}
                        className="pointer-events-none relative"
                      >
                        <AnimalPortrait
                          key={pin.animal.heroImage}
                          src={pin.animal.heroImage}
                        />
                        <span
                          aria-hidden
                          className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-white bg-accent"
                        />
                      </motion.span>
                    ) : (
                      <motion.span
                        initial={
                          reducedMotion ? false : { opacity: 0, scale: 0.8 }
                        }
                        animate={{ opacity: 1, scale: 1 }}
                        className="pointer-events-none relative flex size-8 items-center justify-center"
                      >
                        <span
                          aria-hidden
                          className="absolute inset-0 rounded-full bg-accent/50 motion-safe:animate-ping motion-safe:[animation-duration:2.4s]"
                        />
                        <span className="relative flex size-8 items-center justify-center rounded-full bg-accent font-body text-base leading-none font-bold text-accent-foreground shadow-[0_4px_10px_rgba(80,50,0,0.35)] ring-2 ring-white">
                          {t("mystery")}
                        </span>
                      </motion.span>
                    )}
                  </motion.button>
                </Tooltip.Trigger>
              </foreignObject>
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
            triggerRef.current?.focus();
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
                <AnimalPortrait
                  key={active.animal.heroImage}
                  src={active.animal.heroImage}
                  large
                />
                <Sparkles
                  aria-hidden
                  className="absolute -top-1 -right-3 size-7 text-primary"
                />
              </motion.div>
              <DialogHeader className="gap-3">
                <p className="text-xs font-semibold tracking-wide text-primary">
                  {locale === "vi" ? active.regionNameVi : active.regionNameEn}
                </p>
                <DialogTitle className="text-2xl font-bold">
                  {t(selection?.first ? "found" : "rediscover", {
                    name: animalName,
                  })}
                </DialogTitle>
                <DialogDescription>
                  {t("question", { name: animalName })}
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-3">
                {active.animal.hasPlayableGames ? (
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
                <Button asChild variant="outline" className="min-h-11 w-full">
                  <Link href={`/${locale}/animal/${active.animal.slug}`}>
                    <BookOpen aria-hidden />
                    {t("basicInfo")}
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  className="min-h-11"
                  onClick={() => setSelection(null)}
                >
                  {t("later")}
                </Button>
              </div>
              {!storageAvailable && (
                <p role="status" className="text-xs text-muted-foreground">
                  {t("storageWarning")}
                </p>
              )}
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Tooltip.Provider>
  );
}
