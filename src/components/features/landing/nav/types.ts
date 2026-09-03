import { type Locale } from "@/i18n/config";

export interface NavLinkChild {
  href: string;
  label: string;
}

export interface NavLink {
  href: string;
  label: string;
  children?: NavLinkChild[];
}

export interface LanguageOption {
  locale: Locale;
  label: string;
}

export function getNavHref(path: string, locale: Locale) {
  return path ? `/${locale}/${path}` : `/${locale}`;
}
