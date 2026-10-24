/**
 * ông's field notebook in chapter 1 (docs/so-tay-cua-ngoai-chuong-1.md,
 * section 6): one page per species, in the order the chapter meets them.
 * A page's ink is faded until Út meets the species again; notebook lines
 * of the script are written onto their page by the beat that plays them.
 */

export type PhotoTier = "common" | "behaviour" | "moment";

export const PHOTO_TIERS: readonly PhotoTier[] = [
  "common",
  "behaviour",
  "moment",
];

export interface NotebookEntry {
  /** Script line id (`soTay.c1.<line>`), spoken by the notebook. */
  line: string;
  /**
   * The beat that writes it onto the page. Lines of quests not built yet
   * name the scene their beat will be called after.
   */
  after: string;
}

export interface NotebookSpecies {
  /** Page id: the catalog slug of a species page. */
  id: string;
  /** Species pages take photo, names and status from Firestore; the clue page has none. */
  species: boolean;
  /** The page colours in once this beat is done; absent means not yet in this build. */
  metAfter?: string;
  entries: readonly NotebookEntry[];
  /** The beat that takes each photo; tiers without one are still to come. */
  photos: Partial<Record<PhotoTier, string>>;
}

/** The notebook (and its button) appears once Út has found it. */
export const NOTEBOOK_FOUND_AFTER = "intro-notebook";

export const NOTEBOOK: readonly NotebookSpecies[] = [
  {
    // ông's own page, faded: the cranes come back at the chapter's climax.
    id: "seu-dau-do",
    species: true,
    metAfter: "q4-calling",
    entries: [
      { line: "intro.08", after: "intro-notebook" },
      { line: "intro.09", after: "intro-notebook" },
      { line: "end.06", after: "end" },
    ],
    photos: {
      common: "q4-calling",
      behaviour: "q4-digging",
      moment: "q4-dance",
    },
  },
  {
    id: "co-oc",
    species: true,
    metAfter: "q1-photo",
    entries: [
      { line: "q1.04", after: "q1-shells" },
      { line: "q1.08", after: "q1-photo" },
    ],
    photos: { behaviour: "q1-photo" },
  },
  {
    id: "ga-loi-nuoc-an-do",
    species: true,
    metAfter: "q2-snap",
    entries: [{ line: "q2.07", after: "q2-snap" }],
    photos: { behaviour: "q2-snap" },
  },
  {
    // Freed from the net in quest 3.
    id: "trich-co",
    species: true,
    metAfter: "q3-net",
    entries: [],
    photos: {},
  },
  {
    id: "giang-sen",
    species: true,
    metAfter: "q3-snap-giang-sen",
    entries: [{ line: "q3.n2", after: "q3-snap-giang-sen" }],
    photos: { common: "q3-snap-giang-sen" },
  },
  {
    id: "bo-nong-chan-xam",
    species: true,
    metAfter: "q3-snap-bo-nong",
    entries: [{ line: "q3.n1", after: "q3-snap-bo-nong" }],
    photos: { common: "q3-snap-bo-nong" },
  },
  {
    // What Út finds in quest 3 that is not about a bird.
    id: "manh-moi",
    species: false,
    entries: [
      { line: "q3.08", after: "q3-boat" },
      { line: "q3.09", after: "q3-boat" },
    ],
    photos: {},
  },
];
