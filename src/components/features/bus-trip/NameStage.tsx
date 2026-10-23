"use client";

import { PenLineIcon, TicketIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { type FormEvent, useId, useState } from "react";

import { normalizePlayerName, PLEDGE_NAME_MAX } from "@/lib/bus-trip";
import { cn } from "@/lib/utils";

import { BusStationScenery } from "./BusStationScenery";
import { TitleBanner } from "./trip-art";
import { TRIP_CARD, TRIP_FIELD, TRIP_SUBMIT } from "./trip-form";

/**
 * Before the draw: the player gives their name once. It goes on the ticket
 * and signs the pledge at stage 4.
 */
export function NameStage({ onDone }: { onDone: (name: string) => void }) {
  const t = useTranslations("busTrip.name");
  const id = useId();
  const [value, setValue] = useState("");
  const name = normalizePlayerName(value);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name) onDone(name);
  };

  return (
    <>
      <motion.header
        className="flex flex-col items-center gap-4 text-center font-trip"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <TitleBanner>{t("title")}</TitleBanner>
        <p className="max-w-[34ch] text-[0.95rem] leading-relaxed text-balance text-trip-muted">
          {t("lead")}
        </p>
      </motion.header>
      <motion.form
        onSubmit={submit}
        className={cn(
          TRIP_CARD,
          "relative z-10 mx-auto flex w-full max-w-sm flex-col gap-4 p-5 font-trip text-trip-earth",
        )}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <label htmlFor={id} className="text-sm font-semibold">
          {t("label")}
        </label>
        <span className="relative -mt-2 block">
          <PenLineIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 mt-1 size-4 -translate-y-1/2 text-trip-muted"
          />
          <input
            id={id}
            className={cn(TRIP_FIELD, "pl-11")}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={t("placeholder")}
            maxLength={PLEDGE_NAME_MAX}
            autoComplete="name"
            enterKeyHint="go"
            required
          />
        </span>
        <button type="submit" disabled={!name} className={TRIP_SUBMIT}>
          <TicketIcon aria-hidden className="size-5" />
          {t("submit")}
        </button>
      </motion.form>
      <BusStationScenery
        stopLabel={t("stopSign")}
        className="-mx-4 mt-auto h-[clamp(7.5rem,18svh,12.5rem)] sm:mask-x-from-85% [@media(max-height:720px)]:h-28"
      />
    </>
  );
}
