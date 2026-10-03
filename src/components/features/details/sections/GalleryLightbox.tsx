"use client";

import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { KeyboardEvent } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

interface GalleryLightboxProps {
  images: string[];
  name: string;
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

const navClass =
  "flex size-11 items-center justify-center rounded-full border-2 border-ink bg-paper-card text-ink shadow-[3px_3px_0_0_var(--ink)] transition-transform hover:-translate-y-0.5";

export function GalleryLightbox({
  images,
  name,
  index,
  onIndexChange,
}: GalleryLightboxProps) {
  const t = useTranslations("details.journal.gallery");
  const open = index !== null;
  const current = index ?? 0;
  const total = images.length;

  const step = (delta: number) =>
    onIndexChange((current + delta + total) % total);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onIndexChange(null)}>
      <DialogContent
        showCloseButton={false}
        onKeyDown={onKeyDown}
        className="max-w-4xl gap-0 border-0 bg-transparent p-0 shadow-none sm:max-w-4xl"
        overlayClassName="bg-ink/70 backdrop-blur-sm"
      >
        <DialogTitle className="sr-only">
          {t("lightboxLabel", { index: current + 1, name })}
        </DialogTitle>
        <figure className="rotate-1 bg-paper-card p-3 pb-4 shadow-2xl">
          <div className="relative aspect-4/3 w-full overflow-hidden bg-muted">
            {open ? (
              <Image
                key={images[current]}
                src={images[current]}
                alt={t("lightboxLabel", { index: current + 1, name })}
                fill
                className="object-contain"
                sizes="(max-width: 1024px) 95vw, 56rem"
              />
            ) : null}
          </div>
          <figcaption className="font-cute mt-3 flex items-center justify-between px-1 text-lg text-ink">
            <span>{t("caption", { name, index: current + 1 })}</span>
            <span className="text-sm text-ink/60">
              {t("counter", { index: current + 1, total })}
            </span>
          </figcaption>
        </figure>
        <div className="mt-4 flex items-center justify-center gap-3">
          {total > 1 ? (
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={t("previous")}
              className={navClass}
            >
              <ChevronLeftIcon className="size-5" aria-hidden />
            </button>
          ) : null}
          <DialogClose aria-label={t("close")} className={navClass}>
            <XIcon className="size-5" aria-hidden />
          </DialogClose>
          {total > 1 ? (
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={t("next")}
              className={navClass}
            >
              <ChevronRightIcon className="size-5" aria-hidden />
            </button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
