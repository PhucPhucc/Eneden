import assert from "node:assert/strict";
import test from "node:test";

import { bindArcadeKeyboard } from "@/lib/ecosystem-arcade-input";

function keyboard(type: string, key: string, extra = {}) {
  return Object.assign(new Event(type, { cancelable: true }), {
    key,
    ...extra,
  });
}

function setup() {
  const surface = new EventTarget();
  const windowTarget = new EventTarget();
  const documentTarget = new EventTarget();
  const keys = new Set<string>();
  const state = { playing: false, actions: 0, resets: 0 };
  const cleanup = bindArcadeKeyboard({
    surface,
    windowTarget,
    documentTarget,
    keys,
    isPlaying: () => state.playing,
    onAction: () => state.actions++,
    onReset: () => state.resets++,
  });
  return { surface, windowTarget, documentTarget, keys, state, cleanup };
}

test("page buttons and inactive game surfaces keep native keyboard behavior", () => {
  const env = setup();
  for (const target of [env.surface, env.windowTarget]) {
    const event = keyboard("keydown", " ");
    target.dispatchEvent(event);
    assert.equal(event.defaultPrevented, false);
  }
  env.state.playing = true;
  const pageSpace = keyboard("keydown", " ");
  env.windowTarget.dispatchEvent(pageSpace);
  assert.equal(pageSpace.defaultPrevented, false);
  assert.equal(env.state.actions, 0);
  env.cleanup();
});

test("focused playing surface handles movement and one action per key press", () => {
  const env = setup();
  env.state.playing = true;
  const move = keyboard("keydown", "W");
  env.surface.dispatchEvent(move);
  assert.equal(move.defaultPrevented, true);
  assert.equal(env.keys.has("w"), true);
  env.surface.dispatchEvent(keyboard("keyup", "W"));
  assert.equal(env.keys.size, 0);
  env.surface.dispatchEvent(keyboard("keydown", " "));
  env.surface.dispatchEvent(keyboard("keydown", " ", { repeat: true }));
  assert.equal(env.state.actions, 1);
  const shortcut = keyboard("keydown", "a", { ctrlKey: true });
  env.surface.dispatchEvent(shortcut);
  assert.equal(shortcut.defaultPrevented, false);
  assert.equal(env.keys.size, 0);
  env.cleanup();
});

test("leaving the canvas, switching apps or hiding the page clears held input", () => {
  const env = setup();
  env.state.playing = true;
  for (const [target, type] of [
    [env.surface, "blur"],
    [env.windowTarget, "blur"],
    [env.documentTarget, "visibilitychange"],
  ] as const) {
    env.surface.dispatchEvent(keyboard("keydown", "ArrowRight"));
    assert.equal(env.keys.size, 1);
    target.dispatchEvent(new Event(type));
    assert.equal(env.keys.size, 0);
  }
  assert.equal(env.state.resets, 3);
  env.cleanup();
  env.surface.dispatchEvent(keyboard("keydown", "ArrowRight"));
  assert.equal(env.keys.size, 0);
});
