"use client";

import { useTranslations } from "next-intl";

import { CatalogError } from "@/lib/catalog";
import { cn } from "@/lib/utils";

import { stickerButton } from "./journal/buttons";
import { handwritten } from "./journal/typography";

/**
 * Loading, empty, not-found and error states for catalog data. `journal`
 * matches the field-journal pages; `default` is the site look (map, landing).
 */
export function CatalogFeedback({
  error,
  loading = false,
  onRetry,
  variant = "default",
}: {
  error?: unknown;
  loading?: boolean;
  onRetry?: () => void;
  variant?: "default" | "journal";
}) {
  const t = useTranslations("common");
  const message = loading
    ? "loading"
    : error instanceof CatalogError && error.code === "not-found"
      ? "dataNotFound"
      : error
        ? "dataUnavailable"
        : "dataEmpty";
  const journal = variant === "journal";

  return (
    <div
      role={error ? "alert" : "status"}
      className={cn(
        "flex flex-col items-center gap-3 px-4 text-center",
        journal ? "py-10" : "py-6",
      )}
    >
      <p
        className={
          journal
            ? handwritten({ size: "lg", tone: "muted" })
            : "text-sm text-muted-foreground"
        }
      >
        {t(message)}
      </p>
      {!loading && onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className={
            journal
              ? stickerButton({ tone: "primary" })
              : "rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          }
        >
          {t("retry")}
        </button>
      ) : null}
    </div>
  );
}
