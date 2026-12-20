/**
 * Design tokens from the approved Pen variables (docs/design.md).
 * Market tones are semantic: gain and loss follow the sign of the shown change.
 */
export const colors = {
  // Pure black, as the owner chose after device review (was #0C1018).
  canvas: '#000000',
  text: '#F3F6FF',
  secondary: '#9CAAC1',
  divider: '#232D3D',
  control: '#1C2638',
  accent: '#0066FF',
  link: '#83B6FF',
  gain: '#41D8A4',
  loss: '#FF7789',
  favorite: '#FFC71F',
};

/** Color for a signed change. Zero and unknown values stay neutral. */
export function toneOf(direction: number | undefined) {
  if (!direction) return colors.secondary;
  return direction > 0 ? colors.gain : colors.loss;
}
