"use client";

import { ChevronDownIcon, ImagesIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import Image from "@/components/ui/image";
import {
  polaroid,
  POLAROID_WINDOW,
  revealUp,
  StickerButton,
  Tape,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";
import type { AnimalImageCredit } from "@/types/animal";

import { GalleryLightbox } from "./GalleryLightbox";
import { ChapterHeading, JournalSection } from "./JournalChrome";

/** Photos a phone shows before the "show more" button (two rows of two). */
const PHONE_LIMIT = 4;

interface GallerySectionProps {
  galleryImages: string[];
  credits?: AnimalImageCredit[];
  name: string;
  index: number;
  onOpened: () => void;
}

export function GallerySection({
  galleryImages,
  credits = [],
  name,
  index,
  onOpened,
}: GallerySectionProps) {
  const t = useTranslations("details.journal.gallery");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  // Phones start with the first row or two; the lightbox always has them all.
  const [showAll, setShowAll] = useState(false);
  const hidden = showAll ? 0 : Math.max(0, galleryImages.length - PHONE_LIMIT);

  if (!galleryImages.length) return null;

  const photoCaption = (src: string, imageIndex: number) => {
    const author = credits.find((credit) => credit.imageUrl === src)?.author;
    return author
      ? t("photoBy", { author })
      : t("caption", { name, index: imageIndex + 1 });
  };
  const albumAuthors = [
    ...new Set(
      credits
        .filter((credit) => !credit.imageUrl)
        .map((credit) => credit.author),
    ),
  ];

  return (
    <JournalSection chapter="gallery">
      <ChapterHeading
        id="journal-gallery-heading"
        index={index}
        icon={ImagesIcon}
        title={t("title")}
        hint={t("hint")}
      />
      <ul className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {galleryImages.map((src, imageIndex) => (
          <motion.li
            key={`${src}-${imageIndex}`}
            {...revealUp({ index: imageIndex % 4, y: 24, amount: 0.2 })}
            className={cn(
              "transition-transform duration-300 hover:z-10 hover:scale-105 hover:rotate-0",
              tiltAt(imageIndex, TILTS.scattered),
              hidden && imageIndex >= PHONE_LIMIT && "max-md:hidden",
            )}
          >
            <button
              type="button"
              onClick={() => {
                setLightboxIndex(imageIndex);
                onOpened();
              }}
              aria-label={t("open", { index: imageIndex + 1 })}
              className={cn(
                polaroid({ size: "sm" }),
                "block w-full text-left focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-none",
              )}
            >
              {imageIndex % 3 === 0 ? (
                <Tape className="-top-3 left-1/2 w-16 -translate-x-1/2 rotate-3" />
              ) : null}
              <span className={cn(POLAROID_WINDOW, "aspect-square")}>
                <Image
                  src={src}
                  alt={`${name} ${imageIndex + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
              </span>
              <span className="font-cute mt-2 block truncate text-sm text-ink/80">
                {photoCaption(src, imageIndex)}
              </span>
            </button>
          </motion.li>
        ))}
      </ul>
      {hidden ? (
        <StickerButton
          type="button"
          size="sm"
          raised={false}
          onClick={() => setShowAll(true)}
          className="mt-4 md:hidden"
        >
          {t("showMore", { count: hidden })}
          <ChevronDownIcon className="size-4" aria-hidden />
        </StickerButton>
      ) : null}
      {albumAuthors.length ? (
        <p className="mt-8 text-sm text-ink/60">
          {t("credits", { authors: albumAuthors.join(", ") })}
        </p>
      ) : null}
      <GalleryLightbox
        images={galleryImages}
        name={name}
        index={lightboxIndex}
        onIndexChange={setLightboxIndex}
      />
    </JournalSection>
  );
}
