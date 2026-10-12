import { provinceNames } from "@/data/province-names";
import { getProvinceNameFromRegionSlug } from "@/data/province-slugs";
import { pickLocale } from "@/lib/locale-text";

/** Display name of a route's province; the slug if it is not a current province. */
export function provinceLabel(regionSlug: string, locale: string) {
  const name = getProvinceNameFromRegionSlug(regionSlug);
  const localized = name ? provinceNames[name] : undefined;
  return localized ? pickLocale(localized, locale) : regionSlug;
}

/** Short code printed on the ticket before the server hands out a number. */
export function ticketCode(ticketId: string) {
  return ticketId.replace(/-/g, "").slice(0, 6).toUpperCase();
}
