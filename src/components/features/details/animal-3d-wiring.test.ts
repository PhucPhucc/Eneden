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
  join(dirname(import.meta.filename), "../animal/ModelViewer3D.tsx"),
  "utf8",
);
const viewerTypesSource = readFileSync(
  join(dirname(import.meta.filename), "../../../types/model-viewer.d.ts"),
  "utf8",
);
const spatialSource = readFileSync(
  join(dirname(import.meta.filename), "SpatialAnimalExperience.tsx"),
  "utf8",
);
const spatialRouteSource = readFileSync(
  join(
    dirname(import.meta.filename),
    "../../../app/[locale]/(engagement)/spatial-animal/[slug]/page.tsx",
  ),
  "utf8",
);

test("wires the localized 3D section into the live animal detail flow", () => {
  assert.match(
    detailSource,
    /import \{ ModelViewer3D \} from ["']@\/components\/features\/animal\/ModelViewer3D["'];/,
  );
  assert.match(detailSource, /const t = useTranslations\("details"\);/);
  assert.match(
    detailSource,
    /\{animal\.model3dUrl && \([\s\S]*?<ModelViewer3D[\s\S]*?src=\{animal\.model3dUrl\}[\s\S]*?alt=\{t\("model3dAlt", \{ name \}\)\}[\s\S]*?\)\}/,
  );
  assert.match(detailSource, /\{t\("model3dHint"\)\}/);
  assert.match(
    detailSource,
    /<section[^>]*aria-labelledby="animal-model-3d-heading"/,
  );
  assert.match(detailSource, /<h2[^>]*id="animal-model-3d-heading"/);
  assert.match(detailSource, /text-base/);
  assert.doesNotMatch(detailSource, /text-md/);

  const liveViewer = detailSource.match(/<ModelViewer3D[\s\S]*?\/>/)?.[0];
  assert.ok(liveViewer);
  assert.doesNotMatch(liveViewer, /\bkey=/);

  const descriptionIndex = detailSource.indexOf("<DescriptionSection");
  const modelIndex = detailSource.indexOf("<ModelViewer3D");
  const factsIndex = detailSource.indexOf("<FactsSection");

  assert.ok(descriptionIndex < modelIndex);
  assert.ok(modelIndex < factsIndex);
});

test("configures accessible lazy interaction and reduced motion", () => {
  assert.match(viewerSource, /"camera-controls": true/);
  assert.match(viewerSource, /"touch-action": "pan-y"/);
  assert.match(
    viewerTypesSource,
    /"touch-action"\?: "pan-y" \| "pan-x" \| "none"/,
  );
  assert.match(
    viewerSource,
    /import \{ useReducedMotion \} from "motion\/react";/,
  );
  assert.match(viewerSource, /autoRotate: boolean/);
  assert.match(viewerSource, /"auto-rotate": autoRotate/);
  assert.match(viewerSource, /autoRotate=\{!shouldReduceMotion\}/);
  assert.match(viewerSource, /loading: "lazy"/);
  assert.match(viewerSource, /className: "block h-full w-full"/);
  assert.match(viewerSource, /onLoad/);
  assert.match(viewerSource, /onError/);
  assert.match(viewerSource, /addEventListener\("load"/);
  assert.match(viewerSource, /addEventListener\("error"/);
  assert.match(viewerSource, /el\.loaded/);
  assert.match(viewerSource, /status === "loading"/);
  assert.match(viewerSource, /status === "error"/);
  assert.doesNotMatch(viewerSource, /style: \{/);
});

test("owns source resets and supports shared caller sizing", () => {
  assert.match(viewerSource, /className\?: string/);
  assert.match(viewerSource, /import \{ cn \} from "@\/lib\/utils";/);
  assert.match(
    viewerSource,
    /<ModelViewer3DForSource key=\{props\.src\} \{\.\.\.props\} \/>/,
  );
  assert.match(
    viewerSource,
    /cn\([\s\S]*?"h-\[360px\] w-full md:h-\[520px\]"[\s\S]*?className[\s\S]*?\)/,
  );
  assert.match(viewerSource, /className="h-full w-full/);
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

test("provides a separate spatial route with 3D fallback and accessible escape", () => {
  assert.match(
    spatialRouteSource,
    /<SpatialAnimalExperience slug=\{slug\} locale=\{locale as Locale\} \/>/,
  );
  assert.match(spatialSource, /presentation="immersive"/);
  assert.match(spatialSource, /src=\{animal\.heroImage\}/);
  assert.match(
    spatialSource,
    /if \(event\.key === "Escape"\) setLightboxIndex\(null\)/,
  );
  assert.match(spatialSource, /audioRef\.current\?\.pause\(\)/);
  assert.match(spatialSource, /<SponsorshipModal/);
  assert.match(spatialSource, /animal\/\$\{animal\.slug\}\/game/);
});
