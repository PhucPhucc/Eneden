import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const readSource = (path: string): string =>
  readFileSync(new URL(path, import.meta.url), "utf8");

test("the locale layout registers visits and the footer displays the count", () => {
  const layout = readSource("../app/[locale]/layout.tsx");
  const footer = readSource("./features/landing/footer.tsx");
  const provider = readSource("./providers/visitor-count-provider.tsx");

  assert.match(layout, /<VisitorCountProvider>/);
  assert.match(provider, /fetch\("\/api\/visitors"/);
  assert.match(provider, /method: "POST"/);
  assert.match(footer, /useVisitorCount\(\)/);
  assert.match(footer, /t\("visitorCount"\)/);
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
