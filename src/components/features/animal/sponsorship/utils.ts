import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";

export const AMOUNTS = [5000, 10000, 50000, 100000];

export function getVietQrConfig() {
  return {
    bank: process.env.NEXT_PUBLIC_VIETQR_BANK_ID ?? "",
    account: process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NO ?? "",
    name: process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NAME ?? "ENEDEN",
  };
}

export function isVietQrConfigured(): boolean {
  const { bank, account } = getVietQrConfig();
  return Boolean(bank && account);
}

export function buildVietQrUrl(amount: number, addInfo: string): string {
  const { bank, account, name } = getVietQrConfig();
  const encodedName = encodeURIComponent(name);
  const encodedInfo = encodeURIComponent(addInfo);
  return `https://img.vietqr.io/image/${bank}-${account}-compact2.png?amount=${amount}&addInfo=${encodedInfo}&accountName=${encodedName}`;
}

export function formatSponsorshipAmount(
  amount: number,
  locale: Locale,
  t: ReturnType<typeof useTranslations<"sponsorship">>,
): string {
  const formatted = amount.toLocaleString(locale === "vi" ? "vi-VN" : "en-US");
  return t("amountText", { amount: formatted });
}
