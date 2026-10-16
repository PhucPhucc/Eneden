"use client";

import { ChevronRightIcon, PawPrintIcon, TreesIcon } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import Image from "@/components/ui/image";
import { INK_SHADOW } from "@/components/ui/journal";
import { RedListBadge } from "@/components/ui/RedListBadge";
import { cn } from "@/lib/utils";

import type { ChatToolCard as ChatToolCardData } from "./chat-ui-state";

export function ChatToolCard({ card }: { card: ChatToolCardData }) {
  const t = useTranslations("chatbot");
  const locale = useLocale();
  const href = `/${locale}/${card.kind}/${card.slug}`;
  const FallbackIcon = card.kind === "animal" ? PawPrintIcon : TreesIcon;

  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-3 rounded-2xl border-2 border-ink bg-paper-card p-2 pr-3 text-ink transition-transform hover:-translate-y-0.5 hover:bg-accent/30",
        INK_SHADOW.sm,
      )}
    >
      <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-ink bg-accent text-ink">
        {card.heroImage ? (
          <Image
            src={card.heroImage}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        ) : (
          <FallbackIcon aria-hidden="true" className="size-5" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{card.name}</p>
        {card.kind === "animal" ? (
          <p className="flex min-w-0 items-center gap-1.5 text-xs text-ink/70">
            <RedListBadge status={card.redListStatus} />
            <span className="truncate italic">{card.scientificName}</span>
          </p>
        ) : (
          <p className="font-cute text-sm text-ink/70">{t("openPark")}</p>
        )}
      </div>
      <ChevronRightIcon
        aria-label={card.kind === "animal" ? t("openAnimal") : t("openPark")}
        className="size-4 shrink-0 text-ink/70 transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}
