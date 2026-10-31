"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import type { RefObject } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { LuckyWheelPrizeId } from "@/data/lucky-wheel";
import { stringSeededRandom } from "@/lib/seeded-random";
import { cn } from "@/lib/utils";

import { MascotFace } from "./mascot";
import { PrizeTile } from "./prize-marks";

const CONFETTI_COLOURS = [
  "bg-wheel-green",
  "bg-wheel-gold",
  "bg-wheel-red",
  "bg-white",
] as const;

/** One burst of confetti, the same on every render. */
const CONFETTI = (() => {
  const random = stringSeededRandom("lucky-wheel-confetti");
  return Array.from({ length: 26 }, (_, index) => ({
    x: Math.round((random() - 0.5) * 360),
    drift: Math.round((random() - 0.5) * 80),
    spin: Math.round((random() - 0.5) * 720),
    delay: random() * 0.35,
    duration: 1.6 + random() * 0.9,
    colour: CONFETTI_COLOURS[index % CONFETTI_COLOURS.length],
    shape: index % 3 === 0 ? "size-2 rounded-full" : "h-3 w-1.5 rounded-sm",
  }));
})();

function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {CONFETTI.map((piece, index) => (
        <motion.span
          key={index}
          className={cn("absolute top-0 left-1/2", piece.colour, piece.shape)}
          initial={{ x: piece.x, y: -24, rotate: 0, opacity: 1 }}
          animate={{
            x: piece.x + piece.drift,
            y: 460,
            rotate: piece.spin,
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: piece.duration,
            delay: piece.delay,
            ease: "easeIn",
          }}
        />
      ))}
    </div>
  );
}

interface RewardModalProps {
  prize: LuckyWheelPrizeId | null;
  /** Bumped per win so the confetti bursts again. */
  burst: number;
  open: boolean;
  onClose: () => void;
  /** Where focus lands once the modal closes (the spin button). */
  returnFocusTo: RefObject<HTMLElement | null>;
}

/** The celebration after a spin: the prize, a burst of confetti, one button. */
export function RewardModal({
  prize,
  burst,
  open,
  onClose,
  returnFocusTo,
}: RewardModalProps) {
  const t = useTranslations("luckyWheel");
  const reduceMotion = useReducedMotion();

  return (
    <Dialog
      open={open && prize !== null}
      onOpenChange={(next) => !next && onClose()}
    >
      <DialogContent
        showCloseButton={false}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocusTo.current?.focus();
        }}
        overlayClassName="bg-wheel-brown/60 supports-backdrop-filter:backdrop-blur-none"
        className="max-w-sm gap-0 overflow-hidden rounded-[2.5rem] border-4 border-wheel-gold bg-wheel-cream p-0 font-wheel text-wheel-brown shadow-wheel-lift"
      >
        {prize ? (
          <>
            {reduceMotion ? null : <Confetti key={burst} />}
            <div className="bg-wheel-green px-6 pt-6 pb-12 text-center">
              <p className="font-cute text-lg font-extrabold tracking-wide text-wheel-gold uppercase">
                {prize === "keycap" ? t("modal.special") : t("modal.eyebrow")}
              </p>
            </div>
            <div className="-mt-10 flex flex-col items-center px-6 pb-6 text-center">
              <motion.div
                initial={{ scale: 0.4, rotate: -12, opacity: 0 }}
                animate={{ scale: 1, rotate: -4, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 14 }}
                className="relative"
              >
                <PrizeTile
                  id={prize}
                  size="lg"
                  className="border-4 border-white shadow-wheel-card"
                />
                <MascotFace
                  mood="love"
                  className="absolute -right-12 -bottom-3 size-16"
                />
              </motion.div>
              <DialogTitle className="mt-6 font-cute text-3xl leading-tight font-extrabold text-wheel-brown">
                {t("modal.title", { prize: t(`prizes.${prize}`) })}
              </DialogTitle>
              <DialogDescription className="mt-2 text-base leading-relaxed text-wheel-brown/80">
                {t("modal.body")}
              </DialogDescription>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-full border-2 border-wheel-gold-deep bg-wheel-gold px-8 font-cute text-xl font-extrabold text-wheel-brown shadow-[0_5px_0_var(--color-wheel-gold-deep)] transition-[translate,box-shadow] duration-150 hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_1px_0_var(--color-wheel-gold-deep)] focus-visible:ring-4 focus-visible:ring-wheel-green focus-visible:ring-offset-2 focus-visible:ring-offset-wheel-cream focus-visible:outline-none"
              >
                {t("modal.confirm")}
              </button>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
