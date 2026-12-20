/**
 * Text in the fixed-height iOS Markets header. Dynamic Type would grow the
 * title about threefold at the largest accessibility size and push it out of
 * the bar, as system large titles would be without their own cap. Both lines
 * stop growing at a scale where they still fit; list rows scale fully.
 */
export const HEADER = {
  /** Height of the title row over the navigation bar. */
  bar: 68,
  title: { fontSize: 32, lineHeight: 38, maxScale: 1.2 },
  session: { fontSize: 13, lineHeight: 16, maxScale: 1.3 },
} as const;
