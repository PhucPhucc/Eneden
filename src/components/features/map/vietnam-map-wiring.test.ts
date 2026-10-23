import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

const mapSource = readFileSync(
  join(dirname(import.meta.filename), "VietnamMap.tsx"),
  "utf8",
);
const mapHooksSource = readFileSync(
  join(dirname(import.meta.filename), "map-hooks.ts"),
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
    /import \{\s*coastHaloGeo,\s*countryGeo,\s*neighborGeo,\s*provinceGeo,\s*\} from "@\/data\/map-geo";/,
  );
  assert.match(
    mapSource,
    /computeMapZoomConfig\(provinces, neighborGeo, width, height\)/,
  );

  const neighborsIndex = mapSource.indexOf(
    "<Geographies geography={neighborGeo}>",
  );
  const haloIndex = mapSource.indexOf("<Geographies geography={coastHaloGeo}>");
  const countryIndex = mapSource.indexOf(
    "<Geographies geography={countryGeo}>",
  );
  const provincesIndex = mapSource.indexOf(
    "<Geographies geography={provinces}>",
  );

  assert.ok(neighborsIndex < haloIndex);
  assert.ok(haloIndex < countryIndex);
  assert.ok(countryIndex < provincesIndex);
});

test("draws the sticker coastline with filled bands, not wide strokes", () => {
  const haloBlock = getGeographiesBlock("coastHaloGeo");
  const countryBlock = getGeographiesBlock("countryGeo");

  // Wide strokes on the long coastline made every panning frame re-raster slowly.
  assert.match(haloBlock, /fill=\{geo\.properties\.band === "rim"/);
  assert.doesNotMatch(haloBlock, /strokeWidth=/);
  assert.doesNotMatch(countryBlock, /strokeWidth=/);
});

test("renders neighbors as a neutral non-interactive background layer", () => {
  const neighborsBlock = getGeographiesBlock("neighborGeo");

  assert.match(mapSource, /const NEIGHBOR_FILL = "oklch\(0\.94 0\.05 80\)";/);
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
    /onClick=\{[\s\S]*?isDelta[\s\S]*?provinceTap\.click\(geo\.properties\.name, event\)/,
  );
  assert.doesNotMatch(provincesBlock, /tabIndex=\{-1\}/);
  assert.doesNotMatch(provincesBlock, /aria-hidden=/);
  assert.doesNotMatch(provincesBlock, /focusable="false"/);
});

test("moves the drawn layer with a transform, then reprojects once settled", () => {
  const viewportSource = readFileSync(
    join(dirname(import.meta.filename), "MapViewport.tsx"),
    "utf8",
  );
  // Gestures only update a transform; vectors are redrawn at the rendered zoom.
  assert.match(viewportSource, /scale: projectionScale \* rendered\.k/);
  assert.match(viewportSource, /SETTLE_DELAY_MS/);
  assert.match(viewportSource, /MAX_SCALE_DRIFT/);
  assert.match(
    viewportSource,
    /`translate\(\$\{offsetX\} \$\{offsetY\}\) scale\(\$\{scale\}\)`/,
  );
  assert.doesNotMatch(mapSource, /ZoomableGroup|transform=|getStrokeWidth/);

  // Layers are memoized so per-frame position updates skip them.
  assert.match(mapSource, /const mapLayers = useMemo\(/);
  assert.match(mapSource, /\{mapLayers\}/);
  const labelsIndex = mapSource.indexOf("<ProvinceLabels");
  assert.ok(labelsIndex > mapSource.indexOf("const mapLayers = useMemo("));
  assert.ok(labelsIndex < mapSource.indexOf("<AnimalDiscoveryLayer"));
  assert.match(mapSource, /zoom=\{visibleZoom\}/);
  assert.match(mapSource, /onRenderedZoomChange=\{setVisibleZoom\}/);
  assert.doesNotMatch(mapSource, /onMove=\{/);
});

test("keeps react-simple-maps callbacks stable and never blocks input during animations", () => {
  assert.match(
    mapSource,
    /import \{[\s\S]*?useCallback[\s\S]*?\} from "react";/,
  );
  // Gestures stay enabled mid-animation; starting one stops the animation instead.
  assert.match(
    mapSource,
    /const filterZoomEvent = useCallback\([\s\S]*?closest\("button, \[role='button'\]"\)[\s\S]*?\[\],\s*\);/,
  );
  assert.match(
    mapSource,
    /const handleMoveStart = useCallback\([\s\S]*?stopAnimation\(\)/,
  );
  assert.match(
    mapSource,
    /const handleMoveEnd = useCallback\([\s\S]*?setMapPosition\([\s\S]*?\[mapZoomConfig, setMapPosition\],\s*\);/,
  );
  assert.match(mapSource, /filterZoomEvent=\{filterZoomEvent\}/);
  assert.match(mapSource, /onMoveStart=\{handleMoveStart\}/);
  assert.match(mapSource, /onMoveEnd=\{handleMoveEnd\}/);
  assert.doesNotMatch(mapSource, /filterZoomEvent=\{\(\) =>/);
  assert.doesNotMatch(mapSource, /onMoveEnd=\{\(nextPosition\) =>/);

  // Province clicks and discovery pins are never gated on animation state.
  const clickHandler = mapSource.slice(
    mapSource.indexOf("const handleProvinceClick"),
    mapSource.indexOf("const provinceClickRef"),
  );
  assert.doesNotMatch(clickHandler, /isIntroPlaying|isProgrammaticAnimating/);
  assert.match(
    mapSource,
    // The only extra prop is the bus trip's hunt, never an animation flag.
    /<AnimalDiscoveryLayer pins=\{pins\} locale=\{locale\} hunt=\{hunt\} \/>/,
  );
  assert.match(_introHookSource, /const stopAnimation = useCallback\(/);
  assert.doesNotMatch(
    _introHookSource,
    /if \(isProgrammaticAnimatingRef\.current\) return;/,
  );
});

test("treats a nearly still press on a province as a tap", () => {
  const provincesBlock = getGeographiesBlock("provinces");
  assert.match(mapHooksSource, /const TAP_SLOP_PX = 8;/);
  assert.match(provincesBlock, /onPointerDown=\{[\s\S]*?provinceTap\.down\(/);
  assert.match(provincesBlock, /onPointerUp=\{[\s\S]*?provinceTap\.up\(/);
  assert.match(provincesBlock, /onClick=\{[\s\S]*?provinceTap\.click\(/);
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

test("keeps map pins out of Safari's foreignObject layering bug", () => {
  const read = (file: string) =>
    readFileSync(join(dirname(import.meta.filename), file), "utf8");
  const discoverySource = read("AnimalDiscoveryLayer.tsx");
  const parkPinSource = read("ParkPin.tsx");

  // WebKit positions animated or composited HTML inside foreignObject from the
  // page origin, ignoring the SVG transforms, so the "?" clues vanished on iOS.
  assert.doesNotMatch(discoverySource, /<foreignObject/);

  const start = parkPinSource.indexOf("<foreignObject");
  const end = parkPinSource.indexOf("</foreignObject>", start);
  assert.notEqual(start, -1);
  const foreignBlock = parkPinSource.slice(start, end);
  assert.doesNotMatch(
    foreignBlock,
    /\b(animate-|backdrop-|rotate-|scale-|translate-|relative|absolute|will-change)/,
  );
});
