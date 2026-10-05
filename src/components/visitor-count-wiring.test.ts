import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const readSource = (path: string): string =>
  readFileSync(new URL(path, import.meta.url), "utf8");

test("the locale layout registers visits and the footer displays the count", () => {
  const layout = readSource("../app/[locale]/layout.tsx");
  const content = readSource("./features/landing/footer-content.tsx");
  const provider = readSource("./providers/visitor-count-provider.tsx");

  assert.match(layout, /<VisitorCountProvider>/);
  assert.match(provider, /fetch\("\/api\/visitors"/);
  assert.match(provider, /method: "POST"/);
  assert.match(content, /useVisitorCount\(\)/);
  const footer = readSource("./features/landing/journal-footer.tsx");
  assert.match(footer, /useFooterContent\(\)/);
  assert.match(footer, /t\("visitorCount"\)/);
  assert.match(footer, /\{visitorCountLabel\}/);
  // The landing page and the journal pages share the paper footer.
  const shell = readSource("./features/landing/journal-site-shell.tsx");
  const landing = readSource("../app/[locale]/page.tsx");
  for (const source of [shell, landing]) {
    assert.match(source, /<JournalFooter[ />]/);
    assert.doesNotMatch(source, /<Footer \/>/);
  }
});

test("every website load increments the server-managed visitor count", () => {
  const route = readSource("../app/api/visitors/route.ts");
  const rules = readSource("../../firestore.rules");

  assert.match(route, /collection\("siteStats"\)\.doc\("visitors"\)/);
  assert.match(route, /runTransaction/);
  assert.match(route, /nextCount\s*=.*\+ 1/);
  assert.doesNotMatch(route, /cookies|VISITOR_COOKIE/);
  assert.match(rules, /match \/siteStats\/\{document\}/);
  assert.match(rules, /allow read, write: if false;/);
});
