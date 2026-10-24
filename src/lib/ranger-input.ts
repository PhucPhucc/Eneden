/**
 * Keyboard for "Kiểm Lâm Mê Kông": WASD or arrows move, Shift sneaks, and
 * Space, Enter or E is the action button, held for as long as it is down
 * (clearing a trap or taking a photo takes a moment). Like the ecosystem
 * arcade, only the focused canvas listens, so page buttons keep their keys.
 */

const MOVE_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "w",
  "a",
  "s",
  "d",
]);
const ACTION_KEYS = new Set([" ", "Enter", "e"]);

const normalizeKey = (key: string) =>
  key.length === 1 ? key.toLowerCase() : key;

export interface RangerKeyboardOptions {
  surface: EventTarget;
  windowTarget: EventTarget;
  documentTarget: EventTarget;
  /** Held movement keys plus "Shift". */
  keys: Set<string>;
  isPlaying: () => boolean;
  onAction: (held: boolean) => void;
}

export function bindRangerKeyboard({
  surface,
  windowTarget,
  documentTarget,
  keys,
  isPlaying,
  onAction,
}: RangerKeyboardOptions) {
  const release = () => {
    keys.clear();
    onAction(false);
  };
  const keyDown = (event: Event) => {
    const keyboard = event as KeyboardEvent;
    if (keyboard.key === "Shift") keys.add("Shift");
    if (
      !isPlaying() ||
      keyboard.altKey ||
      keyboard.ctrlKey ||
      keyboard.metaKey
    ) {
      return;
    }
    const key = normalizeKey(keyboard.key);
    if (ACTION_KEYS.has(key)) {
      event.preventDefault();
      if (!keyboard.repeat) onAction(true);
    } else if (MOVE_KEYS.has(key)) {
      event.preventDefault();
      keys.add(key);
    }
  };
  const keyUp = (event: Event) => {
    const key = normalizeKey((event as KeyboardEvent).key);
    keys.delete(key);
    if (ACTION_KEYS.has(key)) onAction(false);
  };
  surface.addEventListener("keydown", keyDown);
  surface.addEventListener("keyup", keyUp);
  surface.addEventListener("blur", release);
  windowTarget.addEventListener("blur", release);
  documentTarget.addEventListener("visibilitychange", release);
  return () => {
    surface.removeEventListener("keydown", keyDown);
    surface.removeEventListener("keyup", keyUp);
    surface.removeEventListener("blur", release);
    windowTarget.removeEventListener("blur", release);
    documentTarget.removeEventListener("visibilitychange", release);
    release();
  };
}

/** Movement from held keys: a direction plus pace (Shift sneaks at half). */
export function keyboardMove(keys: ReadonlySet<string>) {
  const x =
    Number(keys.has("ArrowRight") || keys.has("d")) -
    Number(keys.has("ArrowLeft") || keys.has("a"));
  const y =
    Number(keys.has("ArrowDown") || keys.has("s")) -
    Number(keys.has("ArrowUp") || keys.has("w"));
  return { x, y, pace: keys.has("Shift") ? 0.5 : 1 };
}
