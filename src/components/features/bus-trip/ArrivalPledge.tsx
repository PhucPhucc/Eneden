"use client";

import {
  CheckIcon,
  Loader2Icon,
  LockIcon,
  PenLineIcon,
  WifiOffIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { type FormEvent, useId, useState } from "react";

import {
  normalizePledge,
  PLEDGE_NAME_MAX,
  PLEDGE_TEXT_MAX,
} from "@/lib/bus-trip";
import { cn } from "@/lib/utils";
import type { BusTripPledge } from "@/types/bus-trip";

import type { TicketStatus } from "./ArrivalCertificate";
import { TripLeaf } from "./trip-art";
import {
  TRIP_CARD as CARD,
  TRIP_FIELD as FIELD,
  TRIP_SUBMIT,
} from "./trip-form";

/** Counter turns rust over this share of the limit. */
const NEAR_LIMIT = 0.9;

/**
 * The web version of the paper pledge card: the player writes a promise in
 * their own words and signs it. Signed is final, like ink.
 */
export function ArrivalPledge({
  name,
  signer,
  pledge,
  sent,
  status,
  onSign,
}: {
  name: string;
  /** Typed at stage 1; tickets from before that step sign by hand here. */
  signer?: string;
  pledge?: BusTripPledge;
  sent: boolean;
  status: TicketStatus;
  onSign: (pledge: BusTripPledge) => void;
}) {
  const t = useTranslations("busTrip.arrival");
  const id = useId();
  const reduced = useReducedMotion();
  const [text, setText] = useState("");
  const [signature, setSignature] = useState("");
  const draft = normalizePledge({ text, name: signer ?? signature });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (draft) onSign(draft);
  };

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-3 font-trip text-trip-earth"
    >
      <h2
        id={`${id}-title`}
        className="flex items-center gap-2 font-trip-display text-2xl leading-tight font-bold"
      >
        <TripLeaf tone="forest" className="size-6 shrink-0" />
        {pledge ? t("pledgeSignedTitle") : t("pledgeTitle")}
      </h2>
      {pledge ? (
        <motion.div
          className={cn(CARD, "relative flex flex-col gap-4 p-5 pt-6")}
          initial={reduced ? false : { opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 22 }}
        >
          <span className="absolute -top-4 right-5 grid size-9 place-items-center rounded-full bg-trip-green text-trip-cream shadow-trip-soft ring-4 ring-trip-cream">
            <CheckIcon aria-hidden className="size-5" strokeWidth={3} />
          </span>
          <blockquote className="font-trip-display text-xl leading-snug break-words italic">
            {t("pledgeQuote", { text: pledge.text })}
          </blockquote>
          <p className="self-end border-t-2 border-dashed border-trip-line pt-1.5 font-trip-display text-lg font-bold break-all">
            {t("signedBy", { name: pledge.name })}
          </p>
          <p
            className={cn(
              "flex items-center gap-2 rounded-xl px-3 py-2 text-sm",
              sent
                ? "bg-trip-mint font-semibold text-trip-forest"
                : "bg-trip-cream text-trip-muted",
            )}
            aria-live="polite"
          >
            {sent ? (
              <>
                <CheckIcon aria-hidden className="size-4 shrink-0" />
                {t("pledgeSent")}
              </>
            ) : status === "offline" ? (
              <>
                <WifiOffIcon aria-hidden className="size-4 shrink-0" />
                {t("pledgeOffline")}
              </>
            ) : status === "pending" ? (
              <>
                <Loader2Icon
                  aria-hidden
                  className="size-4 shrink-0 motion-safe:animate-spin"
                />
                {t("pledgeSending")}
              </>
            ) : null}
          </p>
        </motion.div>
      ) : (
        <form onSubmit={submit} className={cn(CARD, "flex flex-col gap-4 p-5")}>
          <p className="text-[15px] leading-relaxed text-trip-earth/85">
            {t("pledgeLead", { name })}
          </p>
          <label className="text-sm font-semibold">
            {t("pledgeLabel")}
            <textarea
              className={cn(FIELD, "min-h-28 resize-y leading-relaxed")}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={t("pledgePlaceholder")}
              maxLength={PLEDGE_TEXT_MAX}
              required
              aria-describedby={`${id}-count`}
            />
            <span
              id={`${id}-count`}
              className={cn(
                "mt-1 block text-right text-xs font-medium tabular-nums transition-colors",
                text.length >= PLEDGE_TEXT_MAX * NEAR_LIMIT
                  ? "text-trip-rust"
                  : "text-trip-muted",
              )}
            >
              {t("pledgeCount", {
                count: text.length,
                max: PLEDGE_TEXT_MAX,
              })}
            </span>
          </label>
          {signer ? (
            <p className="flex items-center gap-2 text-sm font-semibold">
              <PenLineIcon aria-hidden className="size-4 text-trip-muted" />
              {t("signedAs", { name: signer })}
            </p>
          ) : (
            <label className="text-sm font-semibold">
              {t("signLabel")}
              <span className="relative block">
                <PenLineIcon
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-4 mt-1 size-4 -translate-y-1/2 text-trip-muted"
                />
                <input
                  className={cn(FIELD, "pl-11")}
                  value={signature}
                  onChange={(event) => setSignature(event.target.value)}
                  placeholder={t("signPlaceholder")}
                  maxLength={PLEDGE_NAME_MAX}
                  autoComplete="name"
                  required
                  aria-describedby={`${id}-hint`}
                />
              </span>
            </label>
          )}
          <p
            id={`${id}-hint`}
            className="-mt-1 flex items-center gap-1.5 text-xs text-trip-muted"
          >
            <LockIcon aria-hidden className="size-3.5 shrink-0" />
            {t("signHint")}
          </p>
          <button type="submit" disabled={!draft} className={TRIP_SUBMIT}>
            <PenLineIcon aria-hidden className="size-5" />
            {t("sign")}
          </button>
        </form>
      )}
    </section>
  );
}
