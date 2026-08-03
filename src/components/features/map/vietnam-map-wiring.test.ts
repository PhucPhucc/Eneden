import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

const mapSource = readFileSync(
  join(dirname(import.meta.filename), "VietnamMap.tsx"),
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

  assert.match(neighborsBlock, /key=\{geo\.rsmKey\}/);
  assert.match(neighborsBlock, /fill="var\(--muted\)"/);
  assert.match(neighborsBlock, /stroke="var\(--border\)"/);
  assert.match(
    neighborsBlock,
    /strokeWidth=\{getStrokeWidth\([^,]+, position\.zoom\)\}/,
  );
  assert.match(neighborsBlock, /pointerEvents="none"/);
  assert.match(neighborsBlock, /tabIndex=\{-1\}/);
  assert.match(neighborsBlock, /aria-hidden="true"/);
  assert.match(neighborsBlock, /focusable="false"/);
  assert.doesNotMatch(neighborsBlock, /onClick=/);
  assert.match(
    neighborsBlock,
    /default: \{[\s\S]*?fill: "var\(--muted\)"[\s\S]*?outline: "none"[\s\S]*?opacity: 0\.55[\s\S]*?\}/,
  );
  assert.match(
    neighborsBlock,
    /hover: \{[\s\S]*?fill: "var\(--muted\)"[\s\S]*?outline: "none"[\s\S]*?opacity: 0\.55[\s\S]*?\}/,
  );
  assert.match(
    neighborsBlock,
    /pressed: \{[\s\S]*?fill: "var\(--muted\)"[\s\S]*?outline: "none"[\s\S]*?opacity: 0\.55[\s\S]*?\}/,
  );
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
