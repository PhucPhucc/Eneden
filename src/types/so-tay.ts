/**
 * Script types for "Sổ Tay Của Ngoại" (docs/so-tay-cua-ngoai-chuong-1.md).
 * A chapter is a set of scenes; a scene is a list of steps the dialogue
 * runner walks through (src/lib/so-tay-dialogue.ts). Words live in
 * `messages/{vi,en}/game/so-tay`, keyed by the same line ids.
 */

/** People with portraits. */
export type Speaker = "ut" | "ongNgoai" | "edi" | "coBa" | "chuTu" | "chiMai";

/**
 * Who a line belongs to: a person, a page of the notebook, stage narration,
 * or the "in real life" card that closes a chapter.
 */
export type Voice = Speaker | "notebook" | "narration" | "fact";

/** Portrait names, matching the art files (`ong-ngoai_nghen.webp`, …). */
export type Expression =
  | "vui"
  | "met"
  | "soc"
  | "ha-hoc"
  | "hoang"
  | "hon-ho"
  | "cuoi"
  | "ke-chuyen"
  | "tram-ngam"
  | "nghen"
  | "cuoi-lon"
  | "nguong"
  | "gian"
  | "kho-chiu"
  | "ngac-nhien"
  | "giat-minh"
  | "xau-ho"
  | "nho-lai"
  | "khoc"
  | "cuoi-meo"
  | "vay-tay"
  | "nghiem"
  | "cuoi-mat-do"
  | "buon"
  | "thi-tham"
  | "quyet-tam"
  | "run"
  | "hao-hung"
  | "phan-khich"
  | "hanh-phuc";

/** Story flags; see the flag table in the chapter doc. */
export type StoryFlag =
  | "coBa.lessSpray"
  | "tu.reported"
  | "tu.newJob"
  | "tu.ignoredOnce"
  | "nest.disturbed";

export interface LineStep {
  /** Line id inside the chapter, e.g. "q3.C5" → `soTay.c1.q3.C5`. */
  line: string;
  by: Voice;
  face?: Expression;
  /** A fact card links to this species page ("Đọc thêm"). */
  species?: string;
}

export interface ChoiceOption {
  /** Line id of the option text, e.g. "q3.cA". */
  option: string;
  /** Scene to play when chosen. */
  go: string;
  /** Hidden once this flag is set, e.g. "look away" after it backfired. */
  unless?: StoryFlag;
}

export interface ChoiceStep {
  choose: ChoiceOption[];
}

export interface SetStep {
  set: StoryFlag[];
}

export interface GoStep {
  go: string;
}

/** Branches on a flag without showing anything. */
export interface WhenStep {
  when: StoryFlag;
  go: string;
  else?: string;
}

export type ScriptStep = LineStep | ChoiceStep | SetStep | GoStep | WhenStep;

export interface Chapter {
  /** Messages prefix, e.g. "c1". */
  id: string;
  /** Scene ids → steps. A scene that runs out hands control back to play. */
  scenes: Record<string, ScriptStep[]>;
}
