/**
 * Tuning for the 2.5D tile engine that "Sổ Tay Của Ngoại" walks on.
 * Distances are in tiles, times in seconds unless the name says otherwise.
 */

export const PLAYER = {
  speed: 4.2,
  /** Pace at or below this counts as walking quietly. */
  quietPace: 0.6,
  /** Half-size of the feet hitbox. */
  radius: 0.28,
} as const;

export const CRITTERS = {
  /** A running player this close scares animals off. */
  fleeRadius: 3.4,
  /** Even a quiet player this close is too close. */
  personalSpace: 1.1,
  /** Quiet players within this range calm animals down. */
  calmRadius: 4.5,
} as const;

export const PHOTO = {
  range: 4,
} as const;

/** ENV's free wildlife-crime hotline. */
export const WILDLIFE_HOTLINE = "1800 1522";
