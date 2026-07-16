import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

import { details as enDetails } from "../../../messages/en/details";
import { details as viDetails } from "../../../messages/vi/details";

const detailSource = readFileSync(
  join(dirname(import.meta.filename), "AnimalStaticDetail.tsx"),
  "utf8",
);
const viewerSource = readFileSync(
  join(dirname(import.meta.filename), "../../animal/ModelViewer3D.tsx"),
  "utf8",
);

test("wires the localized 3D section into the live animal detail flow", () => {
  assert.match(
    detailSource,
    /import \{ ModelViewer3D \} from ["']@\/components\/animal\/ModelViewer3D["'];/,
  );
  assert.match(detailSource, /const t = useTranslations\("details"\);/);
  assert.match(
    detailSource,
    /\{animal\.model3dUrl && \([\s\S]*?<ModelViewer3D[\s\S]*?key=\{animal\.model3dUrl\}[\s\S]*?src=\{animal\.model3dUrl\}[\s\S]*?alt=\{t\("model3dAlt", \{ name \}\)\}[\s\S]*?\)\}/,
  );
  assert.match(detailSource, /\{t\("model3dHint"\)\}/);

  const descriptionIndex = detailSource.indexOf("<DescriptionSection");
  const modelIndex = detailSource.indexOf("<ModelViewer3D");
  const factsIndex = detailSource.indexOf("<FactsSection");

  assert.ok(descriptionIndex < modelIndex);
  assert.ok(modelIndex < factsIndex);
});

test("configures responsive lazy interaction with loading and error states", () => {
  assert.match(viewerSource, /"camera-controls": true/);
  assert.match(viewerSource, /"auto-rotate": true/);
  assert.match(viewerSource, /loading: "lazy"/);
  assert.match(
    viewerSource,
    /className: "block h-\[360px\] w-full md:h-\[520px\]"/,
  );
  assert.match(viewerSource, /onLoad/);
  assert.match(viewerSource, /onError/);
  assert.match(viewerSource, /status === "loading"/);
  assert.match(viewerSource, /status === "error"/);
  assert.doesNotMatch(viewerSource, /style: \{/);
});

test("provides complete 3D guidance and error copy in both locales", () => {
  for (const details of [viDetails, enDetails]) {
    assert.ok("model3dHint" in details);
    assert.ok("model3dAlt" in details);
    assert.ok("model3dError" in details);

    if (
      !("model3dHint" in details) ||
      !("model3dAlt" in details) ||
      !("model3dError" in details)
    ) {
      continue;
    }

    assert.ok(details.model3dHint.trim().length > 0);
    assert.match(details.model3dAlt, /\{name\}/);
    assert.ok(details.model3dError.trim().length > 0);
  }
});
