import { ChevronDown, Languages } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

import type { LanguageOption } from "./types";

interface LanguageDropdownProps {
  label: string;
  value: Locale;
  options: LanguageOption[];
  onChange: (locale: Locale) => void;
  fullWidth?: boolean;
}

const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: -6, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

export function LanguageSwitcher({
  label,
  value,
  options,
  onChange,
  fullWidth = false,
}: LanguageDropdownProps) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.locale === value);

  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setOpen(false);
    }
  }

  function handleSelect(locale: Locale) {
    onChange(locale);
    setOpen(false);
  }

  return (
    <div
      className={`relative ${fullWidth ? "w-full" : ""}`}
      onBlur={handleBlur}
    >
      <Button
        variant="outline"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`group flex h-10 items-center justify-between gap-2 rounded-full border border-muted-foreground bg-card px-3 font-body text-xs font-medium text-muted-foreground shadow-lg shadow-black/20 outline-none ring-0 backdrop-blur-xl transition-all duration-300 hover:border-accent/45 hover:bg-muted/90 hover:text-accent-ink focus:border-accent/70 focus-visible:ring-2 focus-visible:ring-ring ${
          fullWidth ? "w-full" : "min-w-32"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent-ink ring-1 ring-accent/15 transition-colors duration-300 group-hover:bg-accent/15">
            <Languages size={13} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          size={14}
          strokeWidth={1.8}
          aria-hidden="true"
          className={`shrink-0 text-accent-ink transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={cn(
              "rounded-xl border border-accent/15 bg-card p-1 shadow-xl shadow-black/45 ring-0 backdrop-blur-2xl overflow-hidden",
              fullWidth
                ? "relative mt-2 w-full z-10"
                : "absolute top-full right-0 min-w-40 z-50 mt-2",
            )}
            role="listbox"
            aria-label={label}
          >
            {options.map((option) => {
              const isActive = option.locale === value;

              return (
                <Button
                  key={option.locale}
                  variant={isActive ? "default" : "outline"}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelect(option.locale)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-3 py-2.5 mt-1 first:mt-0 text-left font-body text-sm transition-colors duration-200",
                    isActive
                      ? "bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground"
                      : "bg-card text-muted-foreground",
                  )}
                >
                  <span>{option.label}</span>
                  <span className="font-semibold text-xs tracking-widest text-current">
                    {option.locale.toUpperCase()}
                  </span>
                </Button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
