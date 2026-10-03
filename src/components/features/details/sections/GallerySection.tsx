"use client";

import { ImagesIcon } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  polaroid,
  POLAROID_WINDOW,
  revealUp,
  Tape,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";

import { GalleryLightbox } from "./GalleryLightbox";
import { ChapterHeading, JournalSection } from "./JournalChrome";

interface GallerySectionProps {
  galleryImages: string[];
  name: string;
  index: number;
  onOpened: () => void;
}

export function GallerySection({
  galleryImages,
  name,
  index,
  onOpened,
}: GallerySectionProps) {
  const t = useTranslations("details.journal.gallery");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (!galleryImages.length) return null;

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
                {t("caption", { name, index: imageIndex + 1 })}
              </span>
            </button>
          </motion.li>
        ))}
      </ul>
      <GalleryLightbox
        images={galleryImages}
        name={name}
        index={lightboxIndex}
        onIndexChange={setLightboxIndex}
      />
    </JournalSection>
  );
}
