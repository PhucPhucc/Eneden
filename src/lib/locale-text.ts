import type { LocalizedName } from "@/types/gamification";

type BilingualFields<K extends string> = {
  [P in `${K}Vi` | `${K}En`]?: string | null;
};

/** Reads `${field}Vi` or `${field}En` from a catalog entry; blank when missing. */
export function localize<K extends string>(
  entry: BilingualFields<NoInfer<K>>,
  field: K,
  locale: string,
): string {
  return (locale === "vi" ? entry[`${field}Vi`] : entry[`${field}En`]) ?? "";
}

/** Picks between two loose vi/en values; blank when missing. */
export function localized(locale: string, vi?: string, en?: string) {
  return (locale === "vi" ? vi : en) ?? "";
}

/** Picks from a `{ vi, en }` pair. */
export function pickLocale(name: LocalizedName, locale: string): string {
  return locale === "vi" ? name.vi : name.en;
}
