import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync(
  new URL(
    "../../../../../src/components/features/games/ecosystem-arcade/EcosystemArcadeGame.tsx",
    import.meta.url,
  ),
  "utf8",
);
const parts = readFileSync(
  new URL(
    "../../../../../src/components/features/games/ecosystem-arcade/ArcadeParts.tsx",
    import.meta.url,
  ),
  "utf8",
);

test("both game outcomes redirect to the current animal information page", () => {
  assert.match(source, /if \(phase !== "result"\) return/);
  assert.match(
    source,
    /router\.replace\(`\/\$\{locale\}\/animal\/\$\{animal\.slug\}`\)/,
  );
  assert.match(
    source,
    /animalHref=\{`\/\$\{locale\}\/animal\/\$\{animal\.slug\}`\}/,
  );
  assert.match(parts, /<Link href=\{animalHref\}>/);
});
