export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Where the "Eneden" wordmark sits inside the header logo image (fractions). */
export const LOGO_TEXT_BOX = {
  left: 0.4,
  right: 0.975,
  top: 0.28,
  bottom: 0.75,
} as const;

/** The wordmark's box inside a rendered logo image. */
export function logoTextBox(logo: Box): Box {
  return {
    left: logo.left + logo.width * LOGO_TEXT_BOX.left,
    top: logo.top + logo.height * LOGO_TEXT_BOX.top,
    width: logo.width * (LOGO_TEXT_BOX.right - LOGO_TEXT_BOX.left),
    height: logo.height * (LOGO_TEXT_BOX.bottom - LOGO_TEXT_BOX.top),
  };
}

/**
 * Translation and scale (around the word's centre) that lay the loader's
 * word over the logo's wordmark, matching widths.
 */
export function fitWordToLogo(word: Box, logo: Box) {
  const target = logoTextBox(logo);
  if (word.width <= 0 || target.width <= 0) return null;

  return {
    x: target.left + target.width / 2 - (word.left + word.width / 2),
    y: target.top + target.height / 2 - (word.top + word.height / 2),
    scale: target.width / word.width,
  };
}
