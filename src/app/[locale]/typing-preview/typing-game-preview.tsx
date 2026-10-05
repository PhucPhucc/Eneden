"use client";

import { ArrowLeftIcon, Gamepad2Icon } from "lucide-react";
import Link from "next/link";

import { TypingGame } from "@/components/features/games/TypingGame";
import {
  Eyebrow,
  IconBadge,
  JournalHeading,
  JournalPage,
  stickerButton,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";
import type { AnimalGame } from "@/types/game";

const previewAnimal: Animal = {
  slug: "co-oc",
  nameVi: "Cò ốc",
  nameEn: "Asian openbill",
  scientificName: "Anastomus oscitans",
  redListStatus: "LC",
  heroImage: "",
  galleryImages: [],
  descriptionVi: "Trò chơi tìm từ phù hợp với cò ốc.",
  descriptionEn: "A word game for the Asian openbill.",
  storyVi: "Bản xem thử cho trò chơi gõ chữ.",
  storyEn: "A preview animal for the typing game.",
  threats: [],
  facts: [],
  miniGame: { type: "typing", config: {} },
  regionSlugs: [],
  regions: [],
};

const previewGame: AnimalGame = {
  id: "typing-preview",
  type: "typing",
  version: 1,
  enabled: true,
  titleVi: "Gõ chữ cùng cò ốc",
  titleEn: "Type with the Asian openbill",
  descriptionVi:
    "Chọn những từ phù hợp với loài vật trước khi chúng rơi xuống.",
  descriptionEn: "Catch the words that fit this animal before they fall.",
  config: {
    durationSeconds: 60,
    targetScore: 50,
    fallSpeed: 5,
    spawnIntervalMs: 2400,
    typingWords: [
      {
        id: "snail",
        word: "ốc",
        wordEn: "snail",
        category: "food",
        isValidForAnimal: true,
        factVi: "Ốc là thức ăn của cò ốc.",
        factEn: "Openbills feed on snails.",
      },
      {
        id: "wetland",
        word: "đất ngập nước",
        wordEn: "wetland",
        category: "habitat",
        isValidForAnimal: true,
        factVi: "Cò ốc kiếm ăn ở các vùng đất ngập nước.",
        factEn: "Openbills forage in wetlands.",
      },
      {
        id: "plastic",
        word: "rác nhựa",
        wordEn: "plastic waste",
        category: "threat",
        isValidForAnimal: false,
        factVi: "Rác nhựa không phải thức ăn của cò ốc.",
        factEn: "Plastic waste is not food for openbills.",
      },
      {
        id: "desert",
        word: "sa mạc",
        wordEn: "desert",
        category: "habitat",
        isValidForAnimal: false,
        factVi: "Sa mạc không phải nơi kiếm ăn phù hợp của cò ốc.",
        factEn: "Deserts are not suitable feeding grounds for openbills.",
      },
    ],
  },
};

export function TypingGamePreview({ locale }: { locale: Locale }) {
  return (
    <JournalPage className="px-3 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link
            href={`/${locale}/map`}
            className={stickerButton({ size: "sm", raised: false })}
          >
            <ArrowLeftIcon className="size-4" aria-hidden />
            {locale === "vi" ? "Về bản đồ" : "Back to map"}
          </Link>
        </div>
        <header className="mb-8 flex items-start gap-4">
          <IconBadge icon={Gamepad2Icon} tilt shadow="sm" className="mt-1" />
          <div>
            <Eyebrow>
              {locale === "vi" ? previewAnimal.nameVi : previewAnimal.nameEn}
            </Eyebrow>
            <JournalHeading level={1} size="chapter">
              {locale === "vi"
                ? "Bản thử trò chơi gõ chữ"
                : "Typing game preview"}
            </JournalHeading>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink/70">
              {locale === "vi"
                ? "Trang thử nghiệm đang chạy ngay trong dự án Eneden. Dữ liệu ở đây chỉ dùng để kiểm tra giao diện và cách chơi."
                : "This development preview runs inside Eneden. Its sample content is only for testing the interface and gameplay."}
            </p>
          </div>
        </header>
        <TypingGame
          animal={previewAnimal}
          game={previewGame}
          locale={locale}
          onComplete={() => undefined}
        />
      </div>
    </JournalPage>
  );
}
