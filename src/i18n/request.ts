import { getRequestConfig } from "next-intl/server";

import { defaultLocale, hasLocale } from "./config";

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale;
  const locale =
    requestedLocale && hasLocale(requestedLocale)
      ? requestedLocale
      : defaultLocale;

  // Explicit entrypoints avoid a recursive webpack context over every message file.
  const messages =
    locale === "en"
      ? (await import("../messages/en/index")).default
      : (await import("../messages/vi/index")).default;

  return {
    locale,
    messages,
  };
});
