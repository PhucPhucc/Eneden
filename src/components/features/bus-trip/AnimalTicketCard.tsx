"use client";

import { TicketIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import Image from "@/components/ui/image";

import { TripLeaf } from "./trip-art";

/** The drawn ticket, kept as a strip above the chat: photo, name, code, badge. */
export function AnimalTicketCard({
  name,
  image,
  code,
}: {
  name: string;
  image: string;
  code: string;
}) {
  const t = useTranslations("busTrip.ticket");
  return (
    <div className="relative flex items-center gap-3 overflow-hidden rounded-[20px] border-[1.5px] border-trip-earth/70 bg-trip-card p-2 pr-3 font-trip shadow-trip-soft sm:p-2.5">
      <TripLeaf className="pointer-events-none absolute -right-1.5 -bottom-2 size-9 rotate-[200deg] opacity-20" />
      <span className="relative size-12 shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-trip-earth/15 bg-trip-mint sm:size-14">
        <Image src={image} alt="" fill sizes="56px" className="object-cover" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-trip-display text-base leading-tight font-bold text-trip-earth sm:text-lg">
          {name}
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-xs font-medium text-trip-muted tabular-nums sm:mt-1">
          <TicketIcon aria-hidden className="size-3.5 shrink-0" />
          {t("code", { code })}
        </span>
      </span>
      <span className="relative shrink-0 rounded-md border-[1.5px] border-dashed border-trip-earth/45 bg-trip-ticket px-2.5 py-1 text-[11px] font-extrabold tracking-[0.12em] text-trip-earth uppercase">
        {t("label")}
      </span>
    </div>
  );
}
