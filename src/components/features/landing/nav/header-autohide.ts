/** Scroll distance from the top where the header always stays visible. */
export const TOP_ZONE = 80;
/** Downward travel past the anchor before the header hides. */
export const HIDE_DISTANCE = 24;
/** Upward travel past the anchor before the header comes back. */
export const REVEAL_DISTANCE = 12;

export interface HeaderAutoHideState {
  hidden: boolean;
  /** Scroll position where the current direction run started. */
  anchor: number;
}

export interface HeaderAutoHideInput {
  scrollY: number;
  /** Remaining scroll distance before the page ends. */
  distanceToEnd: number;
  /** Distance to the end inside which the header always shows. */
  endZone: number;
}

export const initialHeaderAutoHideState: HeaderAutoHideState = {
  hidden: false,
  anchor: 0,
};

/**
 * Headroom-style visibility: hide after scrolling down a little, reveal after
 * scrolling up a little, and always show near the top and the end of the page.
 */
export function nextHeaderAutoHideState(
  state: HeaderAutoHideState,
  { scrollY, distanceToEnd, endZone }: HeaderAutoHideInput,
): HeaderAutoHideState {
  if (scrollY <= TOP_ZONE || distanceToEnd <= endZone) {
    return { hidden: false, anchor: scrollY };
  }

  if (state.hidden) {
    if (scrollY > state.anchor) return { hidden: true, anchor: scrollY };
    if (state.anchor - scrollY >= REVEAL_DISTANCE) {
      return { hidden: false, anchor: scrollY };
    }
    return state;
  }

  if (scrollY < state.anchor) return { hidden: false, anchor: scrollY };
  if (scrollY - state.anchor >= HIDE_DISTANCE) {
    return { hidden: true, anchor: scrollY };
  }
  return state;
}
