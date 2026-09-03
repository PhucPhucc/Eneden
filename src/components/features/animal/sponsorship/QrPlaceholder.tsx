import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";

import { formatSponsorshipAmount } from "./utils";

export function QrPlaceholder({
  amount,
  locale,
}: {
  amount: number;
  locale: Locale;
}) {
  const t = useTranslations("sponsorship");

  return (
    <div className="mx-auto mb-4 flex h-64 w-64 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-muted/30">
      <div className="flex size-12 items-center justify-center rounded-xl bg-muted">
        <svg
          className="size-6 text-muted-foreground"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <path d="M14 14h.01M14 17h3M17 14v3M20 20h.01" />
        </svg>
      </div>
      <p className="px-4 text-center text-xs text-muted-foreground">
        {t("qrBankMissing")}
        <br />
        <span className="font-mono text-[10px]">{t("qrEnvMissing")}</span>
      </p>
      <p className="text-center text-sm font-semibold text-foreground">
        {formatSponsorshipAmount(amount, locale, t)}
      </p>
    </div>
  );
}
