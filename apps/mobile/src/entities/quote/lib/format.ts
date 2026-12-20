/** "$104.80" from a decimal string. */
export function formatPrice(price: string) {
  return '$' + Number(price).toFixed(2);
}

/** Prefix a two-decimal value with a typographic sign: "+1.20", "−1.20", "0.00". */
export function signed(value: string, unit = '') {
  return (value.startsWith('-') ? '−' : Number(value) > 0 ? '+' : '') + unit + value.replace('-', '');
}

/** -1, 0 or 1 after rounding to cents, so "−0.00" reads as unchanged. */
export function directionOf(value: number | string | undefined) {
  if (value === undefined) return 0;
  return Math.sign(Number(Number(value).toFixed(2)));
}
