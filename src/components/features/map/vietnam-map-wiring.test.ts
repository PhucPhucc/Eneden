import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

const mapSource = readFileSync(
  join(dirname(import.meta.filename), "VietnamMap.tsx"),
  "utf8",
);
const _introHookSource = readFileSync(
  join(
    dirname(import.meta.filename),
    "../../../hooks/use-map-intro-animation.ts",
  ),
  "utf8",
);

function getGeographiesBlock(geography: string): string {
  const start = mapSource.indexOf(`<Geographies geography={${geography}}>`);
  assert.notEqual(start, -1, `Missing ${geography} Geographies block`);

  const end = mapSource.indexOf("</Geographies>", start);
  assert.notEqual(end, -1, `Unclosed ${geography} Geographies block`);

  return mapSource.slice(start, end + "</Geographies>".length);
}

test("wires regional neighbors into map fitting and beneath Vietnam", () => {
  assert.match(
    mapSource,
    /import \{ countryGeo, neighborGeo, provinceGeo \} from "@\/data\/map-geo";/,
  );
  assert.match(
    mapSource,
    /computeMapZoomConfig\(provinces, neighborGeo, width, height\)/,
  );

  const neighborsIndex = mapSource.indexOf(
    "<Geographies geography={neighborGeo}>",
  );
  const countryIndex = mapSource.indexOf(
    "<Geographies geography={countryOutline}>",
  );
  const provincesIndex = mapSource.indexOf(
    "<Geographies geography={provinces}>",
  );

  assert.ok(neighborsIndex < countryIndex);
  assert.ok(countryIndex < provincesIndex);
});

test("renders neighbors as a neutral non-interactive background layer", () => {
  const neighborsBlock = getGeographiesBlock("neighborGeo");

  assert.match(
    mapSource,
    /const NEIGHBOR_FILL =\s*"color-mix\(in oklch, var\(--secondary\) 45%, var\(--background\)\)";/,
  );
  assert.match(neighborsBlock, /key=\{geo\.rsmKey\}/);
  assert.match(neighborsBlock, /fill=\{NEIGHBOR_FILL\}/);
  assert.match(neighborsBlock, /pointerEvents="none"/);
  assert.match(neighborsBlock, /tabIndex=\{-1\}/);
  assert.match(neighborsBlock, /aria-hidden="true"/);
  assert.match(neighborsBlock, /focusable="false"/);
  assert.doesNotMatch(neighborsBlock, /onClick=/);
  for (const state of ["default", "hover", "pressed"]) {
    assert.match(
      neighborsBlock,
      new RegExp(
        String.raw`${state}: \{[\s\S]*?fill: NEIGHBOR_FILL,[\s\S]*?outline: "none"[\s\S]*?opacity: 0\.9[\s\S]*?\}`,
      ),
    );
  }
});

test("only highlights a province whose region slug is selected", () => {
  const provincesBlock = getGeographiesBlock("provinces");

  // Non-Delta provinces map to a null slug and must not match a null selection.
  assert.match(
    provincesBlock,
    /const isSelected =\s*slug !== null && slug === selectedRegionSlug;/,
  );
});

test("remounts the zoom viewport when the map is resized", () => {
  assert.match(mapSource, /key=\{`\$\{width\}x\$\{height\}`\}/);
});

test("preserves the Delta province interaction path", () => {
  const provincesBlock = getGeographiesBlock("provinces");

  assert.match(
    mapSource,
    /const handleProvinceClick = \(provinceName: string\) => \{/,
  );
  assert.match(
    provincesBlock,
    /const isDelta = isMekongDeltaProvince\(geo\.properties\.name\);/,
  );
  assert.match(
    provincesBlock,
    /onClick=\{[\s\S]*?isDelta[\s\S]*?handleProvinceClick\(geo\.properties\.name\)/,
  );
  assert.doesNotMatch(provincesBlock, /tabIndex=\{-1\}/);
  assert.doesNotMatch(provincesBlock, /aria-hidden=/);
  assert.doesNotMatch(provincesBlock, /focusable="false"/);
});

test("reprojects map vectors and labels without scaling their SVG layer", () => {
  const viewportSource = readFileSync(
    join(dirname(import.meta.filename), "MapViewport.tsx"),
    "utf8",
  );
  assert.match(viewportSource, /scale: projectionScale \* position\.k/);
  assert.doesNotMatch(viewportSource, /transform=/);
  assert.doesNotMatch(mapSource, /ZoomableGroup|transform=|getStrokeWidth/);
  const labelsIndex = mapSource.indexOf("<ProvinceLabels");
  assert.ok(labelsIndex > mapSource.indexOf("<MapViewport"));
  assert.ok(labelsIndex < mapSource.indexOf("</MapViewport>"));
  assert.ok(labelsIndex < mapSource.indexOf("<AnimalDiscoveryLayer"));
  assert.match(mapSource, /onMove=\{handleMove\}/);
  assert.match(mapSource, /zoom=\{visibleZoom\}/);
  assert.match(mapSource, /setGesture\(nextGesture\)/);
  assert.match(mapSource, /setGesture\(null\)/);
});

test("keeps react-simple-maps callbacks stable during the intro animation", () => {
  assert.match(
    mapSource,
    /import \{[\s\S]*?useCallback[\s\S]*?\} from "react";/,
  );
  assert.match(
    mapSource,
    /const filterZoomEvent = useCallback\([\s\S]*?!isIntroPlaying[\s\S]*?isProgrammaticAnimating/,
  );
  assert.match(
    mapSource,
    /const handleMoveEnd = useCallback\([\s\S]*?setMapPosition\([\s\S]*?mapZoomConfig[\s\S]*?\[[\s\S]*?isIntroPlaying[\s\S]*?isProgrammaticAnimating[\s\S]*?\][\s\S]*?\);/,
  );
  assert.match(mapSource, /filterZoomEvent=\{filterZoomEvent\}/);
  assert.match(mapSource, /onMoveEnd=\{handleMoveEnd\}/);
  assert.doesNotMatch(mapSource, /filterZoomEvent=\{\(\) =>/);
  assert.doesNotMatch(mapSource, /onMoveEnd=\{\(nextPosition\) =>/);
});

test("guards controlled map callbacks from writing an unchanged position", () => {
  assert.match(_introHookSource, /function arePositionsEqual\(/);
  assert.match(
    _introHookSource,
    /if \(arePositionsEqual\(positionRef\.current, nextPosition\)\) return;/,
  );
  assert.match(
    _introHookSource,
    /setUserPosition\(\(currentPosition\) =>[\s\S]*?arePositionsEqual\(currentPosition, nextPosition\)/,
  );
});
