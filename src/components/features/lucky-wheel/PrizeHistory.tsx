"use client";

import { History, X } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LUCKY_WHEEL_PRIZES } from "@/data/lucky-wheel";
import { countWins } from "@/lib/lucky-wheel";
import { cn } from "@/lib/utils";
import {
  useLuckyWheelStore,
  useLuckyWheelStoreHydrated,
} from "@/store/luckyWheelStore";

import { MascotFace } from "./mascot";
import { PrizeTile } from "./prize-marks";
import { WHEEL_PILL } from "./wheel-styles";

const PRIZE_IDS = LUCKY_WHEEL_PRIZES.map(({ id }) => id);

/** "Lịch sử quà": the prizes handed out on this booth screen. */
export function PrizeHistory({ className }: { className?: string }) {
  const t = useTranslations("luckyWheel");
  const format = useFormatter();
  const hydrated = useLuckyWheelStoreHydrated();
  const wins = useLuckyWheelStore((state) => state.wins);
  const counts = countWins(wins, PRIZE_IDS);

  return (
    <Sheet>
      <SheetTrigger className={cn(WHEEL_PILL, className)}>
        <History className="size-5" aria-hidden />
        <span className="hidden sm:inline">{t("history.open")}</span>
        <span className="sr-only sm:hidden">{t("history.open")}</span>
        {hydrated && wins.length ? (
          <span className="rounded-full bg-wheel-green px-2 py-0.5 text-xs font-bold text-white">
            {wins.length}
          </span>
        ) : null}
      </SheetTrigger>
      <SheetContent
        showCloseButton={false}
        overlayClassName="bg-wheel-brown/50 supports-backdrop-filter:backdrop-blur-none"
        className="gap-0 border-l-4 border-wheel-gold bg-wheel-cream font-wheel text-wheel-brown data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="relative border-b-2 border-wheel-brown/10 p-6 pr-20">
          <SheetClose
            aria-label={t("history.close")}
            className={cn(WHEEL_PILL, "absolute top-5 right-5 px-0")}
          >
            <X className="size-5" aria-hidden />
          </SheetClose>
          <SheetTitle className="font-cute text-2xl font-extrabold text-wheel-brown">
            {t("history.title")}
          </SheetTitle>
          <SheetDescription className="text-sm text-wheel-brown/80">
            {t("history.description", { count: wins.length })}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <ul className="grid grid-cols-2 gap-2">
            {PRIZE_IDS.map((id) => (
              <li
                key={id}
                className="flex items-center gap-3 rounded-2xl border-2 border-wheel-brown/10 bg-white/70 p-2"
              >
                <PrizeTile id={id} />
                <span className="min-w-0 text-sm leading-tight font-semibold">
                  {t(`prizes.${id}`)}
                  <span className="block font-cute text-lg font-extrabold">
                    {t("history.count", { count: hydrated ? counts[id] : 0 })}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          {hydrated && wins.length ? (
            <ol className="mt-6 flex flex-col gap-2">
              {wins.map((win, index) => (
                <li
                  key={`${win.at}-${index}`}
                  className="flex min-h-14 items-center gap-3 rounded-2xl bg-white/60 px-3 py-2"
                >
                  <PrizeTile id={win.prizeId} />
                  <span className="flex-1 font-semibold">
                    {t(`prizes.${win.prizeId}`)}
                  </span>
                  <time
                    dateTime={new Date(win.at).toISOString()}
                    className="text-sm text-wheel-brown/75 tabular-nums"
                  >
                    {format.dateTime(win.at, {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-10 flex flex-col items-center text-center">
              <MascotFace mood="sleepy" className="size-24" />
              <p className="mt-4 max-w-60 text-base text-wheel-brown/80">
                {t("history.empty")}
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
