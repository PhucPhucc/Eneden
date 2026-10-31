"use client";

import { ChevronDownIcon, MoveHorizontalIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Collapsible } from "radix-ui";
import { type ReactNode, useState } from "react";

import { cn } from "@/lib/utils";

import { stickerButton } from "./buttons";
import { handwritten } from "./typography";

interface FoldProps {
  /** Button text while folded, e.g. "Xem thêm 4 dòng". */
  label: string;
  /** Button text while open; defaults to the shared "Thu gọn". */
  labelOpen?: string;
  /**
   * Keep the top of the content visible while folded, fading it out, so the
   * reader sees what the button opens (long text). Off: hide it entirely.
   */
  peek?: boolean;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
}

/**
 * Folds its content away on phones only. From `md` up the content is always
 * open and the button is gone, so desktop layouts are untouched. The content
 * stays in the DOM while folded (`forceMount`), which keeps it indexable and
 * lets `md:` styles show it; only CSS hides it below `md`.
 */
export function Fold({
  label,
  labelOpen,
  peek = false,
  className,
  contentClassName,
  children,
}: FoldProps) {
  const t = useTranslations("details.journal");
  const [open, setOpen] = useState(false);

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={setOpen}
      className={cn("flex flex-col", className)}
    >
      <Collapsible.Content
        forceMount
        className={cn(
          "relative min-w-0",
          peek
            ? "data-[state=closed]:max-md:max-h-72 data-[state=closed]:max-md:overflow-hidden"
            : "data-[state=closed]:max-md:hidden",
          contentClassName,
        )}
      >
        {children}
        {peek && !open ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-paper to-transparent md:hidden"
          />
        ) : null}
      </Collapsible.Content>
      <Collapsible.Trigger
        className={cn(
          stickerButton({ size: "sm", raised: false }),
          "mt-3 self-start md:hidden",
          peek && !open && "-mt-6 relative z-10",
        )}
      >
        {open ? (labelOpen ?? t("showLess")) : label}
        <ChevronDownIcon
          className={cn("size-4 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </Collapsible.Trigger>
    </Collapsible.Root>
  );
}

/** "Swipe to see more" note under a `rail()`, phones only. */
export function RailHint({ className }: { className?: string }) {
  const t = useTranslations("details.journal");
  return (
    <p
      className={cn(
        handwritten({ size: "sm", tone: "muted" }),
        "flex items-center gap-1.5 md:hidden",
        className,
      )}
    >
      <MoveHorizontalIcon className="size-4" aria-hidden />
      {t("swipeHint")}
    </p>
  );
}
