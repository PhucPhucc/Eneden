import assert from "node:assert/strict";
import test from "node:test";

import { ACHIEVEMENTS, PASSPORT_RANKS, STAMP_SLOTS } from "@/data/gamification";
import { PASSPORT_TABS, SPECIES_FILTERS } from "@/lib/passport-dashboard";
import en from "@/messages/en";
import vi from "@/messages/vi";
import type { StampKind } from "@/types/gamification";

const STAMP_KINDS: StampKind[] = [
  ...STAMP_SLOTS,
  "park",
  "region",
  "personality",
  "ecosystem",
];

for (const [locale, messages] of Object.entries({ vi, en })) {
  test(`${locale}: every passport definition has its copy`, () => {
    type Copy = Record<string, { title?: string; description?: string }>;
    const achievements: Copy = messages.gamification.achievements;
    const stamps = messages.gamification.stamps as unknown as Copy;
    const ranks: Record<string, string> = messages.passport.ranks;
    const slots: Record<string, Record<string, string>> = messages.passport
      .slots;
    const tabs: Record<string, string> = messages.passport.tabs;
    const filters: Record<string, string> = messages.passport.species.filters;

    for (const { id } of ACHIEVEMENTS) {
      assert.ok(achievements[id]?.title, `achievement ${id} title`);
      assert.ok(achievements[id]?.description, `achievement ${id} description`);
    }
    for (const { id } of PASSPORT_RANKS) assert.ok(ranks[id], `rank ${id}`);
    for (const kind of STAMP_KINDS) {
      assert.ok(stamps[kind]?.title, `stamp ${kind} title`);
      assert.ok(stamps[kind]?.description, `stamp ${kind} description`);
    }
    for (const slot of STAMP_SLOTS) {
      for (const key of ["label", "earned", "pending", "cta"]) {
        assert.ok(slots[slot]?.[key], `slot ${slot}.${key}`);
      }
    }
    for (const tab of PASSPORT_TABS) assert.ok(tabs[tab], `tab ${tab}`);
    for (const filter of SPECIES_FILTERS)
      assert.ok(filters[filter], `filter ${filter}`);
  });

  test(`${locale}: the passport no longer promises a shop discount`, () => {
    assert.doesNotMatch(JSON.stringify(messages.passport), /discount/i);
  });
}
