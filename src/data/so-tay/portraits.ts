import type { Expression, Speaker } from "@/types/so-tay";

/**
 * Dialogue portraits. Art lives in public/images/games/so-tay/portraits as
 * `<person>_<expression>.webp` (the naming on the character board). A face
 * without art falls back to the person's default, then to a paper badge.
 *
 * Ông ngoại's faces are cut from the approved sheet and are only ~170 px
 * wide: replace them with the 768 px portraits when those are made.
 */
const DIR = "/images/games/so-tay/portraits";

export interface PortraitSet {
  /** Face used when a line has none, or its face has no art yet. */
  fallback: Expression;
  faces: Partial<Record<Expression, string>>;
}

const faces = (person: string, list: readonly Expression[]) =>
  Object.fromEntries(
    list.map((face) => [face, `${DIR}/${person}_${face}.webp`]),
  ) as Partial<Record<Expression, string>>;

export const PORTRAITS: Partial<Record<Speaker, PortraitSet>> = {
  ongNgoai: {
    fallback: "cuoi",
    faces: faces("ong-ngoai", [
      "cuoi",
      "ke-chuyen",
      "tram-ngam",
      "nghen",
      "cuoi-lon",
      "nguong",
    ]),
  },
};

/**
 * Edi is the Eneden mascot: faces come from its two existing 3×3 sheets.
 * Cell index runs left to right, top to bottom.
 */
export const EDI_SHEETS = {
  directions: "/mascots/eneden-deer-directions.webp",
  reactions: "/mascots/eneden-deer-reactions.webp",
} as const;

export const EDI_FACES: Partial<
  Record<Expression, { sheet: keyof typeof EDI_SHEETS; cell: number }>
> = {
  "ngac-nhien": { sheet: "reactions", cell: 3 },
  "phan-khich": { sheet: "reactions", cell: 4 },
  "hao-hung": { sheet: "reactions", cell: 2 },
  "hanh-phuc": { sheet: "reactions", cell: 8 },
};

/** Edi's resting face (looking straight ahead) for faces not drawn yet. */
export const EDI_DEFAULT = { sheet: "directions", cell: 4 } as const;

/** Badge colours for people without art yet. */
export const BADGE_TONE: Record<Speaker, string> = {
  ut: "bg-[#7FB069]",
  ongNgoai: "bg-[#EDE6D3]",
  edi: "bg-[#9FBF9A]",
  coBa: "bg-[#C9A35C]",
  chuTu: "bg-[#7C8C8A]",
  chiMai: "bg-[#3F6B45] text-paper-card",
};
