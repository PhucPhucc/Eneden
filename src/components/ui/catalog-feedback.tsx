"use client";

import { useTranslations } from "next-intl";

import { CatalogError } from "@/lib/catalog";

export function CatalogFeedback({
  error,
  loading = false,
  onRetry,
}: {
  error?: unknown;
  loading?: boolean;
  onRetry?: () => void;
}) {
  const t = useTranslations("common");
  const message = loading
    ? "loading"
    : error instanceof CatalogError && error.code === "not-found"
      ? "dataNotFound"
      : error
        ? "dataUnavailable"
        : "dataEmpty";

  return (
    <div
      role={error ? "alert" : "status"}
      className="flex flex-col items-center gap-3 px-4 py-6 text-center"
    >
      <p className="text-sm text-muted-foreground">{t(message)}</p>
      {!loading && onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {t("retry")}
        </button>
      ) : null}
    </div>
  );
}
