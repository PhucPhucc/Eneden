"use client";

import { ChevronRightIcon, PawPrintIcon, TreesIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { RedListBadge } from "@/components/ui/RedListBadge";

import type { ChatToolCard as ChatToolCardData } from "./chat-ui-state";

export function ChatToolCard({ card }: { card: ChatToolCardData }) {
  const t = useTranslations("chatbot");
  const locale = useLocale();
  const href = `/${locale}/${card.kind}/${card.slug}`;
  const FallbackIcon = card.kind === "animal" ? PawPrintIcon : TreesIcon;

  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-2 pr-3 text-card-foreground transition-colors hover:border-primary/50 hover:bg-primary/5"
    >
      <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-primary">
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
          <p className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <RedListBadge status={card.redListStatus} />
            <span className="truncate italic">{card.scientificName}</span>
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">{t("openPark")}</p>
        )}
      </div>
      <ChevronRightIcon
        aria-label={card.kind === "animal" ? t("openAnimal") : t("openPark")}
        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}
