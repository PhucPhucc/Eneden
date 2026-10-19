import assert from "node:assert/strict";
import test from "node:test";

import {
  busTripEvent,
  busTripEventCode,
  busTripSpecies,
} from "../../tests/fixtures/bus-trip";
import type { BusTripProgress } from "../types/bus-trip";
import { parseBusTrip } from "./bus-trip";
import {
  checkCompletion,
  completionRequestOf,
  newArrivals,
  parseCompletionRecord,
  parseCompletionRequest,
  pendingCompletion,
  rankLeaderboard,
  submitCompletion,
  wallOrder,
} from "./bus-trip-completion";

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
    { pledge: "Tôi hứa" },
    { pledge: { text: "Tôi hứa" } },
    { pledge: { text: "  ", name: "Lan" } },
    { pledge: { text: "x".repeat(201), name: "Lan" } },
    { pledge: { text: "Tôi hứa", name: "x".repeat(41) } },
    // Field-trip players signed on paper at table 4.
    { via: "field", score: undefined, pledge: { text: "Hứa", name: "Lan" } },
  ])
    assert.equal(
      parseCompletionRequest({ ...game, ...patch }),
      null,
      JSON.stringify(patch),
    );
  assert.equal(parseCompletionRequest("nope"), null);
});

test("a written pledge is cleaned up and travels with web completions", () => {
  assert.deepEqual(
    parseCompletionRequest({
      ...game,
      pledge: { text: "  Tôi sẽ\n không  mua\u0000 ngà voi ", name: " Lan " },
    })?.pledge,
    { text: "Tôi sẽ không mua ngà voi", name: "Lan" },
  );
  // Length counts characters, so emoji and Vietnamese fit the same limit.
  assert.ok(
    parseCompletionRequest({
      ...game,
      pledge: { text: "🦦".repeat(200), name: "Lan" },
    }),
  );
  const progress: BusTripProgress = {
    eventCode: "eneden-2710",
    ticketId,
    animalSlug: "rai-ca-long-mui",
    stage: "arrival",
    seed: 1,
    via: "game",
    score: 10,
  };
  const pledge = { text: "Thấy là báo", name: "Lan" };
  assert.deepEqual(
    completionRequestOf({ ...progress, pledge })?.pledge,
    pledge,
  );
  assert.equal(
    completionRequestOf({ ...progress, via: "field", pledge })?.pledge,
    undefined,
  );
});

test("a numbered ticket only sends again for a pledge not yet stored", () => {
  const progress: BusTripProgress = {
    eventCode: "eneden-2710",
    ticketId,
    animalSlug: "rai-ca-long-mui",
    stage: "arrival",
    seed: 1,
    via: "game",
    score: 10,
  };
  const pledge = { text: "Thấy là báo", name: "Lan" };
  assert.ok(pendingCompletion(progress));
  assert.equal(pendingCompletion({ ...progress, ticketNo: 3 }), null);
  assert.deepEqual(
    pendingCompletion({ ...progress, ticketNo: 3, pledge })?.pledge,
    pledge,
  );
  assert.equal(
    pendingCompletion({ ...progress, ticketNo: 3, pledge, pledgeSent: true }),
    null,
  );
});

test("the server only counts open events and enabled species", () => {
  const trip = parseBusTrip(
    busTripEvent,
    Object.entries(busTripSpecies).map(([id, data]) => ({ id, data })),
    busTripEventCode,
  );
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
    createdAt: 1000,
  });
  assert.deepEqual(
    parseCompletionRecord(
      {
        ticketNo: 5,
        animalSlug: "a",
        via: "game",
        pledge: { text: "Không mua ngà voi", name: "Lan" },
      },
      "x",
    )?.pledge,
    { text: "Không mua ngà voi", name: "Lan" },
  );
  // A malformed pledge is dropped, not the whole sticker.
  assert.equal(
    parseCompletionRecord(
      { ticketNo: 6, animalSlug: "a", via: "game", pledge: { text: 1 } },
      "x",
    )?.pledge,
    undefined,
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
    createdAt: 0,
  });
  assert.deepEqual(
    newArrivals([make(5), make(3), make(4)], new Set(["t4"])).map(
      (r) => r.ticketNo,
    ),
    [3, 5],
  );
});

test("rankLeaderboard orders web scores and shares ranks on ties", () => {
  const make = (ticketNo: number, score?: number) => ({
    ticketId: `t${ticketNo}`,
    ticketNo,
    animalSlug: "a",
    via: score === undefined ? ("field" as const) : ("game" as const),
    ...(score === undefined ? {} : { score }),
    createdAt: 0,
  });
  assert.deepEqual(
    rankLeaderboard([
      make(1, 40),
      make(2),
      make(3, 90),
      make(4, 40),
      make(5, -10),
    ]).map(({ record, rank }) => [record.ticketNo, rank]),
    [
      [3, 1],
      [1, 2],
      [4, 2],
      [5, 4],
    ],
  );
});

test("wallOrder puts ranked tickets first, then the rest newest first", () => {
  const make = (ticketNo: number, score?: number) => ({
    ticketId: `t${ticketNo}`,
    ticketNo,
    animalSlug: "a",
    via: score === undefined ? ("field" as const) : ("game" as const),
    ...(score === undefined ? {} : { score }),
    createdAt: 0,
  });
  const board = rankLeaderboard([make(1, 10), make(4, 50)]);
  assert.deepEqual(
    wallOrder(board, [make(5), make(4, 50), make(2), make(3, -5)]).map(
      ({ record, rank }) => [record.ticketNo, rank],
    ),
    [
      [4, 1],
      [1, 2],
      [5, undefined],
      [3, undefined],
      [2, undefined],
    ],
  );
});
