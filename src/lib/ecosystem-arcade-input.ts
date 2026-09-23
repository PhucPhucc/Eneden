interface ArcadeKeyboardOptions {
  surface: EventTarget;
  windowTarget: EventTarget;
  documentTarget: EventTarget;
  keys: Set<string>;
  isPlaying: () => boolean;
  onAction: () => void;
  onReset: () => void;
}

const normalizeKey = (key: string) =>
  key.length === 1 ? key.toLowerCase() : key;
const movementKeys = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "w",
  "a",
  "s",
  "d",
]);

/** The focusable canvas owns keyboard input; page buttons keep native behavior. */
export function bindArcadeKeyboard({
  surface,
  windowTarget,
  documentTarget,
  keys,
  isPlaying,
  onAction,
  onReset,
}: ArcadeKeyboardOptions) {
  const reset = () => {
    keys.clear();
    onReset();
  };
  const keyDown = (event: Event) => {
    const keyboard = event as KeyboardEvent;
    if (
      !isPlaying() ||
      event.target !== surface ||
      keyboard.altKey ||
      keyboard.ctrlKey ||
      keyboard.metaKey
    )
      return;
    const key = normalizeKey(keyboard.key);
    if (key === " " || key === "Enter") {
      event.preventDefault();
      if (!keyboard.repeat) onAction();
    } else if (movementKeys.has(key)) {
      event.preventDefault();
      keys.add(key);
    }
  };
  const keyUp = (event: Event) => {
    keys.delete(normalizeKey((event as KeyboardEvent).key));
  };
  surface.addEventListener("keydown", keyDown);
  surface.addEventListener("keyup", keyUp);
  surface.addEventListener("blur", reset);
  windowTarget.addEventListener("blur", reset);
  documentTarget.addEventListener("visibilitychange", reset);
  return () => {
    surface.removeEventListener("keydown", keyDown);
    surface.removeEventListener("keyup", keyUp);
    surface.removeEventListener("blur", reset);
    windowTarget.removeEventListener("blur", reset);
    documentTarget.removeEventListener("visibilitychange", reset);
    reset();
  };
}
