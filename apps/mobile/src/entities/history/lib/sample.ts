import type { Bar } from '../model/series';

/**
 * Evenly pick at most `limit` closes, always keeping the first and the newest
 * bar. A 58-point-wide sparkline cannot show 390 minutes; drawing fewer points
 * keeps path building cheap when every trade redraws the row.
 */
export function sampleCloses(bars: readonly Bar[], limit: number) {
  if (bars.length <= limit) return bars.map(bar => bar.close);
  const last = bars.length - 1;
  return Array.from({ length: limit }, (_, i) => bars[Math.round(i * last / (limit - 1))].close);
}
