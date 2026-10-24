"use client";

import { ScrollText } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  Eyebrow,
  JournalHeading,
  JournalPage,
  stickerButton,
} from "@/components/ui/journal";
import { FLOCKS } from "@/data/so-tay/world";
import { cloudinaryImageUrl } from "@/lib/cloudinary";
import { useAllAnimals } from "@/lib/queries";
import { useSoTayStore, useSoTayStoreHydrated } from "@/store/soTayStore";

import type { SoTayImages, UtView } from "./so-tay-renderer";
import { SoTayWorld } from "./SoTayWorld";

const SPRITES = "/images/games/so-tay/sprites";
const DEER_SHEET = "/mascots/eneden-deer-directions.webp";
/** Út's look: "a" or "b" on the approved sheet; a picker comes later. */
const UT_LOOK = "a";
const UT_VIEWS: readonly UtView[] = ["truoc", "nghieng", "sau"];

function loadImage(src: string, onLoad: (image: HTMLImageElement) => void) {
  const image = new Image();
  image.decoding = "async";
  image.onload = () => onLoad(image);
  image.src = src;
}

/**
 * "Sổ Tay Của Ngoại", chapter 1 so far: the opening and quest 1 in the
 * walkable world. Progress is saved on this device.
 */
export function SoTayGame() {
  const t = useTranslations("soTay");
  const locale = useLocale();
  const hydrated = useSoTayStoreHydrated();
  const progress = useSoTayStore((state) => state.progress);
  const save = useSoTayStore((state) => state.save);
  const restart = useSoTayStore((state) => state.restart);
  const { data: animals } = useAllAnimals();
  const bySlug = useMemo(
    () => new Map((animals ?? []).map((animal) => [animal.slug, animal])),
    [animals],
  );
  const imagesRef = useRef<SoTayImages>({ ut: {}, birds: new Map() });
  // Bumped on restart, so the world starts fresh from the reset progress.
  const [run, setRun] = useState(0);

  useEffect(() => {
    const images = imagesRef.current;
    if (!images.deer) loadImage(DEER_SHEET, (image) => (images.deer = image));
    if (!images.ongHammock) {
      loadImage(
        `${SPRITES}/ong-ngoai_nam-vong.webp`,
        (image) => (images.ongHammock = image),
      );
    }
    for (const view of UT_VIEWS) {
      if (images.ut[view]) continue;
      loadImage(
        `${SPRITES}/ut-${UT_LOOK}_${view}.webp`,
        (image) => (images.ut[view] = image),
      );
    }
  }, []);

  // The birds are paper standees of their catalog photos, as in M1.
  useEffect(() => {
    const images = imagesRef.current;
    for (const { slug } of FLOCKS) {
      const animal = animals?.find((item) => item.slug === slug);
      if (images.birds.has(slug) || !animal?.heroImage) continue;
      loadImage(cloudinaryImageUrl(animal.heroImage, 256), (image) =>
        images.birds.set(slug, image),
      );
    }
  }, [animals]);

  return (
    <JournalPage className="px-3 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto grid max-w-6xl gap-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid gap-1">
            <Eyebrow>{t("speakers.notebook")}</Eyebrow>
            <JournalHeading level={1} size="section">
              {t("world.title")}
            </JournalHeading>
          </div>
          <Link
            href={`/${locale}/so-tay/kich-ban`}
            className={stickerButton({ size: "sm" })}
          >
            <ScrollText className="size-4" aria-hidden />
            {t("world.script")}
          </Link>
        </header>
        {hydrated ? (
          <SoTayWorld
            key={run}
            progress={progress}
            images={imagesRef}
            animals={bySlug}
            onSave={save}
            onRestart={() => {
              restart();
              setRun((count) => count + 1);
            }}
          />
        ) : (
          <p className="font-cute text-ink/70">{t("world.loading")}</p>
        )}
      </div>
    </JournalPage>
  );
}
