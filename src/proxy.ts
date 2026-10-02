import createMiddleware from "next-intl/middleware";

import { defaultLocale, locales } from "./i18n/config";

export const proxy = createMiddleware({
  locales,
  defaultLocale,
  localeDetection: false,
});

export const config = {
  matcher: [
    "/",
    "/(vi|en|zh)/:path*",
    "/((?!api|cms|_next|_vercel|.*\\..*).*)",
  ],
};
