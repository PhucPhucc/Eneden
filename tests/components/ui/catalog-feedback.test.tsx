import assert from "node:assert/strict";
import test from "node:test";

import { NextIntlClientProvider } from "next-intl";
import { renderToStaticMarkup } from "react-dom/server";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import { CatalogError } from "@/lib/catalog";
import { common as en } from "@/messages/en/common";
import { common as vi } from "@/messages/vi/common";

for (const [locale, common] of [
  ["vi", vi],
  ["en", en],
] as const) {
  for (const [error, expected] of [
    [undefined, common.dataEmpty],
    [new CatalogError("not-found"), common.dataNotFound],
    [new CatalogError("not-configured"), common.dataUnavailable],
    [new Error("permission-denied"), common.dataUnavailable],
  ] as const) {
    test(`${locale} renders ${expected} with a retry action`, () => {
      const html = renderToStaticMarkup(
        <NextIntlClientProvider
          locale={locale}
          messages={{ common }}
          timeZone="Asia/Ho_Chi_Minh"
        >
          <CatalogFeedback error={error} onRetry={() => {}} />
        </NextIntlClientProvider>,
      );
      assert.ok(html.includes(expected));
      assert.ok(html.includes(common.retry));
      assert.ok(!html.includes("permission-denied"));
      assert.ok(!html.includes("Firebase client configuration"));
    });
  }
}

test("the journal variant uses the field-journal look", () => {
  const html = renderToStaticMarkup(
    <NextIntlClientProvider
      locale="vi"
      messages={{ common: vi }}
      timeZone="Asia/Ho_Chi_Minh"
    >
      <CatalogFeedback
        variant="journal"
        error={new Error("x")}
        onRetry={() => {}}
      />
    </NextIntlClientProvider>,
  );
  assert.ok(html.includes("font-cute"));
  assert.ok(html.includes("border-ink"));
  assert.ok(!html.includes("text-muted-foreground"));
});
