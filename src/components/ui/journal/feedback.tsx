"use client";

import { CheckIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max: number;
  /** Accessible name; omit only when a visible label already says the value. */
  label?: string;
  className?: string;
}

/** Inked progress tube that fills with primary green. */
export function ProgressBar({
  value,
  max,
  label,
  className,
}: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div
      role={label ? "progressbar" : undefined}
      aria-label={label}
      aria-valuemin={label ? 0 : undefined}
      aria-valuemax={label ? max : undefined}
      aria-valuenow={label ? value : undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "h-2.5 w-32 overflow-hidden rounded-full border border-ink bg-paper",
        className,
      )}
    >
      <motion.div
        className="h-full bg-primary"
        initial={false}
        animate={{ width: `${percent}%` }}
      />
    </div>
  );
}

interface StampCheckboxProps {
  checked: boolean;
  /** Id of the element that names this item. */
  labelledBy: string;
  className?: string;
}

/** Read-only check box; the tick lands like a stamp when it turns on. */
export function StampCheckbox({
  checked,
  labelledBy,
  className,
}: StampCheckboxProps) {
  return (
    <span
      role="checkbox"
      aria-checked={checked}
      aria-readonly
      aria-labelledby={labelledBy}
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-md border-2",
        checked ? "border-primary" : "border-paper-edge",
        className,
      )}
    >
      <AnimatePresence>
        {checked ? (
          <motion.span
            initial={{ scale: 2, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: -8, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 14 }}
            className="text-primary"
          >
            <CheckIcon className="size-5" strokeWidth={3} aria-hidden />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}
