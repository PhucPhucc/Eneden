import { hasLocale } from "@/i18n/config";
import type { ChatPageContext } from "@/lib/chat-request";
import { isSlug } from "@/lib/guards";

/** The species or park page behind a localized pathname, if any. */
export function getChatPageContext(pathname: string): ChatPageContext | null {
  const [locale, section, slug] = pathname.split("/").filter(Boolean);
  if (!locale || !hasLocale(locale) || !isSlug(slug)) return null;

  if (section === "animal") return { kind: "animal", slug };
  if (section === "park") return { kind: "park", slug };
  return null;
}
