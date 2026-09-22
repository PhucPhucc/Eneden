"use client";

import {
  CameraIcon,
  ImagesIcon,
  LeafIcon,
  MinusIcon,
  PlusIcon,
  RotateCcwIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { parseSafariConfig } from "@/lib/animal-games";
import type { ShotStatus } from "@/lib/photo-safari";
import type { GameModuleProps } from "@/types/game";

import {
  loadSafariImages,
  SafariCanvas,
  type SafariPhoto,
} from "./safari-canvas";

type Panel = "intro" | "photo" | "album" | "complete" | null;

export function PhotoSafariGame({
  animal,
  game,
  locale,
  onComplete,
}: GameModuleProps) {
  const t = useTranslations("game.safari");
  const subject = locale === "vi" ? animal.nameVi : animal.nameEn;
  // A round owns a consistent config snapshot even if the catalog refetches.
  const [config] = useState(() => parseSafariConfig(game.config));
  const reduce = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<SafariCanvas | null>(null);
  const completion = useRef(onComplete);
  useEffect(() => {
    completion.current = onComplete;
  }, [onComplete]);
  const [load, setLoad] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [panel, setPanel] = useState<Panel>("intro");
  const [photos, setPhotos] = useState<SafariPhoto[]>([]);
  const [status, setStatus] = useState<ShotStatus>("search");
  const [finished, setFinished] = useState(false);
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let controller: SafariCanvas | undefined;
    loadSafariImages(config)
      .then((images) => {
        if (cancelled || !canvas.current) return;
        controller = new SafariCanvas(
          canvas.current,
          config,
          images,
          locale,
          {
            onStatus: setStatus,
            onPhoto: (photo, complete) => {
              setCurrent(-1);
              setPhotos((old) => [...old, photo]);
              setFinished(complete);
              setPanel("photo");
              if (complete) completion.current();
            },
            onError: () => setLoad("error"),
          },
          false,
        );
        engine.current = controller;
        setLoad("ready");
      })
      .catch(() => {
        if (!cancelled) setLoad("error");
      });
    return () => {
      cancelled = true;
      controller?.destroy();
      engine.current = null;
    };
  }, [config, locale, attempt]);

  useEffect(() => {
    engine.current?.setReducedMotion(!!reduce);
  }, [reduce, load]);

  function closePanel() {
    if (panel === "intro" && !started) {
      setStarted(true);
    }
    if (panel === "photo" && finished) {
      setPanel("complete");
      return;
    }
    if (panel === "complete") return;
    setPanel(null);
    engine.current?.setPaused(false);
    engine.current?.focus();
  }
  function openPanel(next: Panel) {
    engine.current?.setPaused(true);
    setPanel(next);
  }
  function restart() {
    setFinished(false);
    setPhotos([]);
    setCurrent(0);
    setStatus("search");
    setPanel(null);
    engine.current?.reset();
    engine.current?.focus();
  }
  function retry() {
    engine.current?.destroy();
    engine.current = null;
    setFinished(false);
    setStarted(false);
    setPhotos([]);
    setPanel("intro");
    setLoad("loading");
    setAttempt((a) => a + 1);
  }
  const photoIndex = current < 0 ? photos.length - 1 : current;
  const photo = photos[photoIndex];
  const title = locale === "vi" ? game.titleVi : game.titleEn;
  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-3xl border border-emerald-900/20 bg-[#132e27] text-[#f5f1dd] shadow-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <div>
          <p className="mb-1 flex items-center gap-2 text-xs uppercase tracking-widest text-emerald-200">
            <LeafIcon className="size-3.5" />
            {t("eyebrow")}
          </p>
          <h2 className="font-display text-xl sm:text-2xl">{title}</h2>
        </div>
        <span
          className="rounded-full border border-emerald-100/20 px-4 py-2 text-sm"
          aria-live="polite"
        >
          {t("progress", { count: photos.length, total: config.birds.length })}
        </span>
      </div>
      <div className="relative">
        <canvas
          ref={canvas}
          tabIndex={0}
          role="application"
          aria-label={t("canvasLabel", { name: subject })}
          aria-describedby="safari-controls"
          className="block h-[56svh] min-h-72 max-h-[720px] w-full touch-none cursor-none outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-200 sm:h-[65svh]"
        />
        {load !== "ready" && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#132e27] p-6 text-center"
            role={load === "error" ? "alert" : "status"}
          >
            <p>{t(load === "error" ? "assetError" : "loading")}</p>
            {load === "error" && <Button onClick={retry}>{t("retry")}</Button>}
          </div>
        )}
      </div>
      <div className="sticky bottom-0 z-10 space-y-3 bg-[#132e27] px-4 py-3 sm:static sm:space-y-4 sm:px-6 sm:py-4">
        <p
          className="min-h-6 text-center text-sm text-emerald-100"
          role="status"
          aria-live="polite"
        >
          {t(`status.${status}`, { name: subject })}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            variant="secondary"
            size="icon"
            aria-label={t("farther")}
            onClick={() => engine.current?.zoom(1 / 1.2)}
            disabled={load !== "ready" || panel !== null}
          >
            <MinusIcon />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            aria-label={t("closer")}
            onClick={() => engine.current?.zoom(1.2)}
            disabled={load !== "ready" || panel !== null}
          >
            <PlusIcon />
          </Button>
          <Button
            className="min-h-11 bg-[#f1dfaa] px-6 text-[#18382e] hover:bg-[#fff0c9]"
            onClick={() => engine.current?.capture()}
            disabled={load !== "ready" || panel !== null}
          >
            <CameraIcon />
            {t("capture")}
          </Button>
          <Button
            variant="secondary"
            onClick={() => openPanel("album")}
            disabled={!photos.length || load !== "ready"}
          >
            <ImagesIcon />
            {t("album")}
          </Button>
          <Button
            variant="secondary"
            onClick={() => openPanel("intro")}
            disabled={load !== "ready"}
          >
            {t("help")}
          </Button>
        </div>
        <p
          id="safari-controls"
          className="mx-auto hidden max-w-3xl text-center text-xs leading-relaxed text-emerald-100/70 sm:block"
        >
          {t("controls")}
        </p>
        <p className="text-center text-xs text-emerald-100/70 sm:hidden">
          {t("touchControls")}
        </p>
      </div>
      <Dialog
        open={panel !== null && load === "ready"}
        onOpenChange={(open) => {
          if (!open) closePanel();
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-h-[85svh] overflow-y-auto sm:max-w-xl"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            engine.current?.focus();
          }}
        >
          <DialogTitle>
            {panel === "intro"
              ? title
              : panel === "complete"
                ? t("completeTitle")
                : panel === "album"
                  ? t("album")
                  : t("factTitle")}
          </DialogTitle>
          <DialogDescription>
            {panel === "intro"
              ? t("intro", { total: config.birds.length, name: subject })
              : panel === "complete"
                ? t("completeDescription")
                : t("albumDescription")}
          </DialogDescription>
          {panel === "intro" && (
            <>
              <p className="text-sm leading-relaxed">
                {t("distanceRule", { name: subject })}
              </p>
              <p className="text-sm leading-relaxed">{t("controls")}</p>
              <Button onClick={closePanel}>
                {started ? t("continue") : t("start")}
              </Button>
            </>
          )}
          {(panel === "photo" || panel === "album") && photo && (
            <>
              <motion.img
                key={photo.birdId}
                initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                src={photo.imageUrl}
                alt={t("photoAlt", { number: photoIndex + 1, name: subject })}
                className="aspect-3/2 w-full rounded-xl object-cover"
              />
              <p className="text-sm leading-relaxed">
                {locale === "vi" ? photo.fact.textVi : photo.fact.textEn}
              </p>
              <a
                href={photo.fact.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-primary underline"
              >
                {t("source")}
              </a>
              {panel === "album" && (
                <div className="flex flex-wrap gap-2">
                  {photos.map((item, index) => (
                    <Button
                      key={item.birdId}
                      variant={index === photoIndex ? "default" : "outline"}
                      onClick={() => setCurrent(index)}
                      aria-label={t("photoAlt", {
                        number: index + 1,
                        name: subject,
                      })}
                    >
                      {index + 1}
                    </Button>
                  ))}
                </div>
              )}
              <Button onClick={closePanel}>
                {panel === "photo" && finished ? t("result") : t("continue")}
              </Button>
            </>
          )}
          {panel === "complete" && (
            <div className="flex flex-wrap gap-3">
              <Button onClick={restart}>
                <RotateCcwIcon />
                {t("again")}
              </Button>
              <Button asChild variant="outline">
                <Link href={`/${locale}/map`}>{t("backToMap")}</Link>
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
