import assert from "node:assert/strict";
import test from "node:test";

import { discoveryId } from "@/lib/map-discovery";
import {
  createDiscoveryStore,
  DISCOVERY_STORAGE_KEY,
} from "@/store/discoveryStore";

function memoryStorage(initial: string | null = null) {
  let raw = initial;
  return {
    getItem: () => raw,
    setItem: (key: string, value: string) => {
      assert.equal(key, DISCOVERY_STORAGE_KEY);
      raw = value;
    },
  };
}

test("discoveries persist once per province and animal, independently of language", () => {
  const storage = memoryStorage();
  const store = createDiscoveryStore(storage);
  const id = discoveryId("dong-thap", "bird");
  store.getState().discover(id);
  store.getState().discover(id);
  assert.deepEqual(store.getState().discoveredIds, [id]);
  const restored = createDiscoveryStore(storage);
  assert.equal(restored.getState().hydrated, false);
  restored.getState().hydrate();
  assert.deepEqual(restored.getState().discoveredIds, [id]);
  restored.getState().discover(discoveryId("an-giang", "bird"));
  assert.equal(restored.getState().discoveredIds.length, 2);
});

test("corrupt and old storage recover without preventing new discoveries", () => {
  for (const raw of [
    "broken",
    "null",
    '{"version":2,"discoveredIds":[]}',
    '{"version":1,"discoveredIds":[null,12,"bad"]}',
  ]) {
    const store = createDiscoveryStore(memoryStorage(raw));
    store.getState().hydrate();
    assert.equal(store.getState().hydrated, true);
    assert.deepEqual(store.getState().discoveredIds, []);
    store.getState().discover(discoveryId("dong-thap", "bird"));
    assert.equal(store.getState().discoveredIds.length, 1);
  }
});

test("denied reads and writes retain in-session discoveries and expose a save warning", () => {
  const store = createDiscoveryStore({
    getItem: () => {
      throw new Error("denied");
    },
    setItem: () => {
      throw new Error("quota");
    },
  });
  store.getState().hydrate();
  assert.equal(store.getState().storageAvailable, false);
  store.getState().discover(discoveryId("dong-thap", "bird"));
  store.getState().hydrate();
  assert.equal(store.getState().discoveredIds.length, 1);
  assert.equal(store.getState().storageAvailable, false);
});
