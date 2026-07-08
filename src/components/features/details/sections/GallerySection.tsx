"use client";

import { ImageIcon } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";

interface GallerySectionProps {
  galleryImages: string[];
  name: string;
}

export function GallerySection({ galleryImages, name }: GallerySectionProps) {
  const t = useTranslations("details");

  if (!galleryImages.length) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="border-t border-border py-16"
    >
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="font-display mb-8 flex items-center gap-2 text-2xl font-bold text-foreground">
          <ImageIcon className="size-5 text-primary" />
          {t("gallery")}
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {galleryImages.map((src, index) => (
            <motion.div
              key={`${src}-${index}`}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.04 }}
              className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
            >
              <Image
                src={src}
                alt={`${name} ${index + 1}`}
                fill
                className="object-cover transition-transform duration-300 hover:scale-110"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
