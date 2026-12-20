/** Largest growth of a segmented control under the system font scale. */
export const SEGMENT_SCALE_LIMIT = 1.5;

/**
 * Size of an Android segmented control at the given font scale. Compose
 * scales the label's sp by the system font scale, so a fixed-width row
 * clipped "Demo" to "De" at the largest setting. The row and its label grow
 * together up to the limit; beyond it the label is held so it still fits.
 */
export function segmentLayout(fontScale: number, width: number) {
  const k = Math.min(Math.max(fontScale, 1), SEGMENT_SCALE_LIMIT);
  return { width: width * k, height: 48 + 24 * (k - 1), fontSize: 14 * k / Math.max(fontScale, 1) };
}

/**
 * Font size for an icon drawn from a font glyph inside a fixed square.
 * Android scales text by the font scale, which pushed the glyph out of its
 * square; dividing it out keeps the icon at its intended size.
 */
export function fixedGlyph(size: number, fontScale: number) {
  return size / Math.max(fontScale, 1);
}
