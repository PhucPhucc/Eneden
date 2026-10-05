import { motion } from "motion/react";
import { useId } from "react";

import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

import type { LanguageOption } from "./types";

interface LanguageSwitcherProps {
  label: string;
  value: Locale;
  options: LanguageOption[];
  onChange: (locale: Locale) => void;
  fullWidth?: boolean;
}

/** Segmented locale toggle; the active pill slides between options. */
export function LanguageSwitcher({
  label,
  value,
  options,
  onChange,
  fullWidth = false,
}: LanguageSwitcherProps) {
  const pillId = useId();

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "relative flex h-10 items-center gap-0.5 rounded-full border border-foreground/10 bg-foreground/[0.04] p-1",
        fullWidth && "w-full",
      )}
    >
      {options.map((option) => {
        const isActive = option.locale === value;

        return (
          <button
            key={option.locale}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={option.label}
            title={option.label}
            onClick={() => !isActive && onChange(option.locale)}
            className={cn(
              "relative flex h-full items-center justify-center rounded-full px-3 font-body text-xs font-semibold tracking-widest transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
              fullWidth && "flex-1",
              isActive
                ? "text-accent-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {isActive && (
              <motion.span
                layoutId={pillId}
                aria-hidden="true"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-full bg-accent shadow-[0_0_14px_rgba(232,184,74,0.35)]"
              />
            )}
            <span className="relative">
              {fullWidth ? option.label : option.locale.toUpperCase()}
            </span>
          </button>
        );
      })}
    </div>
  );
}
