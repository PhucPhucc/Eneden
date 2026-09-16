import assert from "node:assert/strict";
import test from "node:test";

import {
  animal,
  park,
  parkRecord as record,
} from "../../tests/fixtures/catalog";
import { buildParkMapMarkers } from "./park-map-markers";

const animals = [animal];

test("markers preserve their animal, coordinates, and matching zone", () => {
  const markers = buildParkMapMarkers(animals, park.zones, [record]);
  assert.equal(markers.length, 1);
  assert.equal(markers[0].animal.slug, record.animalSlug);
  assert.equal(markers[0].zone, park.zones[0]);
  assert.equal(markers[0].lat, 10.7);
  assert.equal(markers[0].lng, 105.5);
});

for (const zoneId of [undefined, "unknown-zone"]) {
  test(`markers with zoneId ${zoneId} are not assigned an unrelated zone`, () => {
    const markers = buildParkMapMarkers(animals, park.zones, [
      { ...record, zoneId },
    ]);
    assert.equal(markers.length, 1);
    assert.equal(markers[0].zone, undefined);
  });
}

test("markers survive an empty zone list", () => {
  const markers = buildParkMapMarkers(animals, [], [record]);
  assert.equal(markers.length, 1);
  assert.equal(markers[0].zone, undefined);
});

test("records for missing animals are omitted", () => {
  assert.deepEqual(buildParkMapMarkers([], park.zones, [record]), []);
});

test("missing, non-finite, or out-of-range coordinates are omitted", () => {
  for (const coordinates of [
    { markerLat: undefined },
    { markerLng: undefined },
    { markerLat: NaN },
    { markerLng: Infinity },
    { markerLat: 91 },
    { markerLat: -91 },
    { markerLng: 181 },
    { markerLng: -181 },
  ]) {
    assert.deepEqual(
      buildParkMapMarkers(animals, park.zones, [{ ...record, ...coordinates }]),
      [],
    );
  }
});

test("zero coordinates are valid", () => {
  const markers = buildParkMapMarkers(animals, park.zones, [
    { ...record, markerLat: 0, markerLng: 0 },
  ]);
  assert.equal(markers.length, 1);
  assert.equal(markers[0].lat, 0);
  assert.equal(markers[0].lng, 0);
});
