"use client";

import { ArrowLeft, ReceiptText } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { JournalSiteShell } from "@/components/features/landing/journal-site-shell";
import Image from "@/components/ui/image";
import {
  Chip,
  DASHED_RULE,
  Eyebrow,
  Handwritten,
  IconBadge,
  InkStamp,
  JournalHeading,
  PaperCard,
  polaroid,
  POLAROID_WINDOW,
  revealUp,
  StickerButton,
  stickerButton,
  STICKY_NOTE,
  Tape,
  tiltAt,
} from "@/components/ui/journal";
import { localized } from "@/lib/locale-text";
import type { SavedOrder, SavedOrderLine } from "@/lib/order-history";
import { cn } from "@/lib/utils";
import { useOrderStore, useOrderStoreHydrated } from "@/store/orderStore";

import { OrderTotals } from "./OrderTotals";
import { Price } from "./Price";

const TIMES = " × ";

function lineName(line: SavedOrderLine, locale: string) {
  const name = localized(locale, line.nameVi, line.nameEn) || line.nameVi;
  const variant = line.variantId
    ? localized(locale, line.variantNameVi, line.variantNameEn) ||
      line.variantNameVi
    : "";
  return variant ? `${name} (${variant})` : name;
}

function Receipt({ order, index }: { order: SavedOrder; index: number }) {
  const t = useTranslations("shop.orders");
  const locale = useLocale();
  const sentOn = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(order.submittedAt));

  const contactLine = [
    order.contact.name,
    order.contact.phone,
    order.contact.email,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <motion.li {...revealUp({ index })}>
      <PaperCard
        radius="2xl"
        shadow="md"
        className={cn("p-5 sm:p-6", tiltAt(index))}
      >
        <Tape size="sm" className="-top-3 left-8 -rotate-3" />
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <InkStamp
              size="sm"
              tone="border-stamp text-stamp"
              className="font-display text-base font-bold tracking-wide"
            >
              {order.code}
            </InkStamp>
            <p className="mt-2 font-cute text-sm text-ink/70">
              {t("sentOn", { date: sentOn })}
            </p>
          </div>
          <Chip variant="solid" className="-rotate-2">
            {t("status")}
          </Chip>
        </div>

        <section className={cn("mt-5 border-t-2 pt-4", DASHED_RULE)}>
          <h3 className="font-cute text-sm font-bold text-ink/80">
            {t("items")}
          </h3>
          <ul className="mt-3 space-y-3">
            {order.lines.map((line) => (
              <li
                key={`${line.productSlug}::${line.variantId ?? ""}`}
                className="flex items-center gap-3"
              >
                <Link
                  href={`/${locale}/shop/${line.productSlug}`}
                  className={cn(
                    polaroid({ size: "sm" }),
                    "block w-14 shrink-0 -rotate-2 p-1 pb-1",
                  )}
                >
                  <span className={cn(POLAROID_WINDOW, "aspect-square")}>
                    {line.image ? (
                      <Image
                        src={line.image}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : null}
                  </span>
                </Link>
                <span className="min-w-0 flex-1 truncate text-sm text-ink">
                  {line.quantity}
                  {TIMES}
                  {lineName(line, locale)}
                </span>
                <Price amount={line.lineTotal} size="sm" />
              </li>
            ))}
          </ul>
          <OrderTotals
            size="sm"
            className={cn("mt-4 border-t-2 pt-3", DASHED_RULE)}
            subtotal={order.subtotal}
            total={order.total}
            discounts={order.discounts.map((entry, index) => ({
              key: `${index}`,
              ...entry,
            }))}
          />
        </section>

        <section className={cn("mt-4 border-t-2 pt-4", DASHED_RULE)}>
          <h3 className="font-cute text-sm font-bold text-ink/80">
            {t("contactTitle")}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink">{contactLine}</p>
          <p className="text-sm leading-relaxed text-ink/80">
            {order.contact.address}
          </p>
          {order.contact.note ? (
            <p className="mt-1 text-sm text-ink/70 italic">
              {t("note")}
              {": "}
              {order.contact.note}
            </p>
          ) : null}
        </section>
      </PaperCard>
    </motion.li>
  );
}

function SavedContactCard() {
  const t = useTranslations("shop.orders");
  const contact = useOrderStore((state) => state.contact);
  const setContact = useOrderStore((state) => state.setContact);
  if (!contact) return null;
  return (
    <PaperCard variant="dashed" shadow="none" radius="2xl" className="p-5">
      <JournalHeading level={2} size="small">
        {t("savedContactTitle")}
      </JournalHeading>
      <p className="mt-1 text-sm text-ink/70">{t("savedContactHint")}</p>
      <p className="mt-3 text-sm leading-relaxed text-ink">
        {[contact.name, contact.phone, contact.email, contact.address]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <button
        type="button"
        onClick={() => setContact(null)}
        className={cn(stickerButton({ size: "sm", raised: false }), "mt-4")}
      >
        {t("forget")}
      </button>
    </PaperCard>
  );
}

export function OrdersPage() {
  const t = useTranslations("shop.orders");
  const locale = useLocale();
  const hydrated = useOrderStoreHydrated();
  const orders = useOrderStore((state) => state.orders);
  const clearOrders = useOrderStore((state) => state.clearOrders);

  return (
    <JournalSiteShell className="px-4 pb-24 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href={`/${locale}/shop`}
          className={cn(stickerButton({ size: "sm", raised: false }), "mb-10")}
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("browse")}
        </Link>

        <header className="mb-10 flex items-start gap-4">
          <IconBadge
            icon={ReceiptText}
            tilt
            shadow="sm"
            className="mt-2 hidden sm:flex"
          />
          <div className="max-w-3xl">
            <Eyebrow tone="primary">{t("eyebrow")}</Eyebrow>
            <JournalHeading level={1} size="hero" className="mt-2">
              {t("title")}
            </JournalHeading>
            <Handwritten size="lg" tone="muted" className="mt-4">
              {t("intro")}
            </Handwritten>
          </div>
        </header>

        {!hydrated ? null : orders.length === 0 ? (
          <PaperCard
            variant="dashed"
            shadow="none"
            radius="2xl"
            className="flex flex-col items-center px-6 py-14 text-center"
          >
            <Handwritten size="lg" tone="muted">
              {t("empty")}
            </Handwritten>
            <StickerButton tone="primary" asChild className="mt-6">
              <Link href={`/${locale}/shop`}>{t("browse")}</Link>
            </StickerButton>
          </PaperCard>
        ) : (
          <>
            <ul className="space-y-8">
              {orders.map((order, index) => (
                <Receipt key={order.code} order={order} index={index} />
              ))}
            </ul>
            <p className={cn(STICKY_NOTE, "mt-10 -rotate-1 text-sm")}>
              <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-2 bg-paper-card/70" />
              {t("deviceNote")}
            </p>
            <button
              type="button"
              onClick={clearOrders}
              className={cn(
                stickerButton({ size: "sm", raised: false }),
                "mt-6",
              )}
            >
              {t("clear")}
            </button>
          </>
        )}

        {hydrated ? (
          <div className="mt-10">
            <SavedContactCard />
          </div>
        ) : null}
      </div>
    </JournalSiteShell>
  );
}
