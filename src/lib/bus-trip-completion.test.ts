import assert from "node:assert/strict";
import test from "node:test";

import type { BusTripProgress } from "../types/bus-trip";
import {
  checkCompletion,
  completionRequestOf,
  newArrivals,
  parseCompletionRecord,
  parseCompletionRequest,
  submitCompletion,
} from "./bus-trip-completion";
import { getBusTrip } from "./bus-trip-source";

const ticketId = "3b241101-e2bb-4255-8caf-4136c566a962";
const game = {
  eventCode: "eneden-2710",
  ticketId,
  animalSlug: "rai-ca-long-mui",
  via: "game",
  score: 120,
};

test("completion requests are validated before a number is handed out", () => {
  assert.deepEqual(parseCompletionRequest(game), game);
  const field = { ...game, via: "field", score: undefined };
  assert.deepEqual(parseCompletionRequest(field), {
    eventCode: game.eventCode,
    ticketId,
    animalSlug: game.animalSlug,
    via: "field",
  });
  for (const patch of [
    { ticketId: "not-a-uuid" },
    { ticketId: ticketId.toUpperCase() },
    { eventCode: "Bad Code" },
    { animalSlug: "../users" },
    { via: "walk" },
    { score: 12.5 },
    { score: 99999 },
    { score: undefined },
    { via: "field", score: 10 },
    { pledges: "report-wildlife-crime" },
    { pledges: ["plant-a-tree"] },
    { pledges: ["report-wildlife-crime", "report-wildlife-crime"] },
  ])
    assert.equal(
      parseCompletionRequest({ ...game, ...patch }),
      null,
      JSON.stringify(patch),
    );
  assert.equal(parseCompletionRequest("nope"), null);
});

test("pledges travel with the request in a fixed order", () => {
  assert.deepEqual(
    parseCompletionRequest({
      ...game,
      pledges: ["responsible-travel", "no-wildlife-products"],
    })?.pledges,
    ["no-wildlife-products", "responsible-travel"],
  );
  assert.equal(
    parseCompletionRequest({ ...game, pledges: [] })?.pledges,
    undefined,
  );
  const progress: BusTripProgress = {
    eventCode: "eneden-2710",
    ticketId,
    animalSlug: "rai-ca-long-mui",
    stage: "arrival",
    seed: 1,
    via: "field",
  };
  assert.deepEqual(
    completionRequestOf(progress, ["report-wildlife-crime"])?.pledges,
    ["report-wildlife-crime"],
  );
  assert.equal(completionRequestOf(progress, [])?.pledges, undefined);
});

test("the server only counts open events and enabled species", async () => {
  const trip = await getBusTrip("eneden-2710");
  const request = parseCompletionRequest(game)!;
  const open = trip.event.opensAt + 1;
  assert.equal(checkCompletion(request, trip, open), null);
  assert.equal(
    checkCompletion(request, trip, trip.event.closesAt),
    "event-closed",
  );
  assert.equal(
    checkCompletion({ ...request, animalSlug: "seu-dau-do" }, trip, open),
    "unknown-species",
  );
  const disabled = {
    ...trip,
    species: trip.species.map((entry) => ({ ...entry, enabled: false })),
  };
  assert.equal(checkCompletion(request, disabled, open), "unknown-species");
});

test("progress turns into a request only once the trip is finished", () => {
  const progress: BusTripProgress = {
    eventCode: "eneden-2710",
    ticketId,
    animalSlug: "rai-ca-long-mui",
    stage: "arrival",
    seed: 1,
  };
  assert.equal(completionRequestOf(progress), null);
  assert.deepEqual(completionRequestOf({ ...progress, via: "field" }), {
    eventCode: "eneden-2710",
    ticketId,
    animalSlug: "rai-ca-long-mui",
    via: "field",
  });
  assert.equal(
    completionRequestOf({ ...progress, via: "game", score: 42 })?.score,
    42,
  );
});

test("submitting tells numbers, retryable failures and final ones apart", async () => {
  const request = parseCompletionRequest(game)!;
  const reply =
    (status: number, body: unknown = {}): typeof fetch =>
    async () =>
      new Response(JSON.stringify(body), { status });
  assert.deepEqual(
    await submitCompletion(request, reply(200, { ticketNo: 7 })),
    { ok: true, ticketNo: 7 },
  );
  assert.deepEqual(await submitCompletion(request, reply(200, {})), {
    ok: false,
    retry: true,
  });
  assert.deepEqual(await submitCompletion(request, reply(429)), {
    ok: false,
    retry: true,
  });
  assert.deepEqual(await submitCompletion(request, reply(503)), {
    ok: false,
    retry: true,
  });
  assert.deepEqual(await submitCompletion(request, reply(409)), {
    ok: false,
    retry: false,
  });
  const offline: typeof fetch = async () => {
    throw new TypeError("Failed to fetch");
  };
  assert.deepEqual(await submitCompletion(request, offline), {
    ok: false,
    retry: true,
  });
});

test("the TV reads completion records defensively and queues new ones in order", () => {
  const stamp = { toMillis: () => 1000 };
  const record = parseCompletionRecord(
    {
      ticketNo: 3,
      animalSlug: "rai-ca-long-mui",
      via: "game",
      score: 40,
      createdAt: stamp,
    },
    ticketId,
  );
  assert.deepEqual(record, {
    ticketId,
    ticketNo: 3,
    animalSlug: "rai-ca-long-mui",
    via: "game",
    score: 40,
    pledges: [],
    createdAt: 1000,
  });
  assert.deepEqual(
    parseCompletionRecord(
      {
        ticketNo: 5,
        animalSlug: "a",
        via: "field",
        pledges: ["responsible-travel", "bogus", "no-wildlife-products"],
      },
      "x",
    )?.pledges,
    ["no-wildlife-products", "responsible-travel"],
  );
  // A server timestamp still pending reads as null.
  assert.equal(
    parseCompletionRecord(
      { ticketNo: 4, animalSlug: "a", via: "field", createdAt: null },
      "x",
    )?.createdAt,
    0,
  );
  for (const bad of [
    { ticketNo: 0 },
    { ticketNo: 1.5 },
    { via: "bus" },
    { animalSlug: "A B" },
  ])
    assert.equal(
      parseCompletionRecord(
        { ticketNo: 1, animalSlug: "a", via: "game", ...bad },
        "x",
      ),
      null,
    );
  const make = (ticketNo: number) => ({
    ticketId: `t${ticketNo}`,
    ticketNo,
    animalSlug: "a",
    via: "field" as const,
    pledges: [],
    createdAt: 0,
  });
  assert.deepEqual(
    newArrivals([make(5), make(3), make(4)], new Set(["t4"])).map(
      (r) => r.ticketNo,
    ),
    [3, 5],
  );
});
