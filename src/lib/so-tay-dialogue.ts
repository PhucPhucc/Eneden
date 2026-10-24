import type {
  Chapter,
  ChoiceOption,
  LineStep,
  ScriptStep,
  StoryFlag,
} from "@/types/so-tay";

/**
 * Walks a "Sổ Tay Của Ngoại" scene step by step. The cursor is plain data
 * (scene, position, flags), so it can be saved and tested; flag and jump
 * steps run silently, and only lines and choices are shown.
 */
export interface DialogueCursor {
  scene: string;
  index: number;
  /** Sorted and unique, so cursors compare and serialise cleanly. */
  flags: readonly StoryFlag[];
}

export type DialogueView =
  | { kind: "line"; step: LineStep }
  | { kind: "choice"; options: ChoiceOption[] }
  | { kind: "done"; flags: readonly StoryFlag[] };

/** A silent run longer than this means two scenes jump into each other. */
const MAX_SILENT_STEPS = 200;

const isLine = (step: ScriptStep): step is LineStep => "line" in step;

const withFlags = (
  flags: readonly StoryFlag[],
  added: readonly StoryFlag[],
): StoryFlag[] => [...new Set([...flags, ...added])].sort();

function stepAt(chapter: Chapter, cursor: DialogueCursor) {
  const steps = chapter.scenes[cursor.scene];
  if (!steps) throw new Error(`Unknown scene: ${cursor.scene}`);
  return steps[cursor.index];
}

/** Runs flag and jump steps until a line, a choice or the end of the scene. */
export function settle(
  chapter: Chapter,
  cursor: DialogueCursor,
): DialogueCursor {
  let current = cursor;
  for (let i = 0; i < MAX_SILENT_STEPS; i += 1) {
    const step = stepAt(chapter, current);
    if (!step || isLine(step) || "choose" in step) return current;
    if ("set" in step) {
      current = {
        ...current,
        index: current.index + 1,
        flags: withFlags(current.flags, step.set),
      };
    } else if ("when" in step) {
      const target = current.flags.includes(step.when) ? step.go : step.else;
      current = target
        ? { ...current, scene: target, index: 0 }
        : { ...current, index: current.index + 1 };
    } else {
      current = { ...current, scene: step.go, index: 0 };
    }
  }
  throw new Error(`Scene ${cursor.scene} never reaches a line or an end`);
}

export function startScene(
  chapter: Chapter,
  scene: string,
  flags: readonly StoryFlag[] = [],
): DialogueCursor {
  return settle(chapter, { scene, index: 0, flags: withFlags(flags, []) });
}

/** What to show now. Choices list only the options still open. */
export function viewOf(chapter: Chapter, cursor: DialogueCursor): DialogueView {
  const step = stepAt(chapter, cursor);
  if (!step) return { kind: "done", flags: cursor.flags };
  if (isLine(step)) return { kind: "line", step };
  if ("choose" in step) {
    return {
      kind: "choice",
      options: step.choose.filter(
        (option) => !option.unless || !cursor.flags.includes(option.unless),
      ),
    };
  }
  throw new Error("Cursor was not settled");
}

/** Moves past the current line. */
export function advance(
  chapter: Chapter,
  cursor: DialogueCursor,
): DialogueCursor {
  return settle(chapter, { ...cursor, index: cursor.index + 1 });
}

/** Picks an option of the current choice; unknown or hidden options are ignored. */
export function choose(
  chapter: Chapter,
  cursor: DialogueCursor,
  optionId: string,
): DialogueCursor {
  const view = viewOf(chapter, cursor);
  if (view.kind !== "choice") return cursor;
  const option = view.options.find((item) => item.option === optionId);
  return option ? startScene(chapter, option.go, cursor.flags) : cursor;
}

/** next-intl key under the `soTay` namespace, e.g. `c1.q3.C5`. */
export const messageKey = (chapter: Chapter, lineId: string) =>
  `${chapter.id}.${lineId}`;

/** Every line and option id a chapter uses. */
export function chapterLineIds(chapter: Chapter): string[] {
  return Object.values(chapter.scenes).flatMap((steps) =>
    steps.flatMap((step) =>
      isLine(step)
        ? [step.line]
        : "choose" in step
          ? step.choose.map((option) => option.option)
          : [],
    ),
  );
}

/** Jumps to scenes that do not exist; empty when the chapter is sound. */
export function brokenJumps(chapter: Chapter): string[] {
  const problems: string[] = [];
  for (const [scene, steps] of Object.entries(chapter.scenes)) {
    for (const step of steps) {
      const targets =
        "choose" in step
          ? step.choose.map((option) => option.go)
          : "when" in step
            ? [step.go, ...(step.else ? [step.else] : [])]
            : "go" in step
              ? [step.go]
              : [];
      for (const target of targets) {
        if (!chapter.scenes[target]) problems.push(`${scene} → ${target}`);
      }
    }
  }
  return problems;
}
