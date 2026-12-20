import type { Bar } from '@/entities/history';
import { colors } from '@/shared/ui';

export function lineTone(change: number) {
  return change > 0 ? '#41D8A4' : change < 0 ? '#FF7789' : colors.secondary;
}

/**
 * Screen geometry of a series. Without `axis`, observed bars spread across
 * the width and every gap, however long, takes one extra slot. With `axis`,
 * x is time: the width holds `axis` slots of the session (390 one-minute
 * slots for 1D), so the line grows rightward through the day and older
 * points never move when a new bar opens.
 */
export function layout(bars: Bar[], width: number, height: number, candles: boolean, axis?: number) {
  const low = Math.min(...bars.map(bar => candles ? bar.low : bar.close));
  const high = Math.max(...bars.map(bar => candles ? bar.high : bar.close));
  const pad = Math.max((high - low) * 0.12, 0.02);
  const top = high + pad;
  const span = high - low + 2 * pad;
  const y = (value: number) => (top - value) / span * height;
  if (axis) {
    const step = (width - 16) / axis;
    const points = bars.map((bar, i) => ({
      x: 8 + (bar.slot + 0.5) * step,
      gap: i > 0 && bar.slot > bars[i - 1].slot + 1,
      open: y(bar.open), high: y(bar.high), low: y(bar.low), close: y(bar.close),
    }));
    return { points, top, span, step };
  }
  // Reserve one extra space per gap, regardless of how many buckets are absent.
  const slots = [0];
  for (let i = 1; i < bars.length; i++) {
    slots.push(slots[i - 1] + Math.min(2, bars[i].slot - bars[i - 1].slot));
  }
  const step = (width - 16) / Math.max(1, slots[slots.length - 1]);
  const points = bars.map((bar, i) => ({
    x: bars.length === 1 ? width / 2 : 8 + slots[i] * step,
    gap: i > 0 && bar.slot > bars[i - 1].slot + 1,
    open: y(bar.open), high: y(bar.high), low: y(bar.low), close: y(bar.close),
  }));
  return { points, top, span, step };
}

export type Frame = ReturnType<typeof layout>;
type Point = Frame['points'][number];

function mix(a: number, b: number, t: number) {
  'worklet';
  return a + (b - a) * t;
}

function blend(a: Point, b: Point, t: number): Point {
  'worklet';
  return {
    x: mix(a.x, b.x, t), close: mix(a.close, b.close, t), open: mix(a.open, b.open, t),
    high: mix(a.high, b.high, t), low: mix(a.low, b.low, t), gap: t < 0.5 ? a.gap : b.gap,
  };
}

// Repeat existing vertices on the shorter side so candles merge at exact
// observed positions. The cursor never sees intermediate animation frames.
function sample(points: Point[], fraction: number) {
  'worklet';
  return points[Math.round(fraction * (points.length - 1))];
}

export function interpolateFrame(a: Frame, b: Frame, t: number): Frame {
  'worklet';
  if (t >= 1) return b;
  if (t <= 0) return a;
  const count = Math.max(a.points.length, b.points.length);
  // A live trade adds or replaces a bar at the end. Pair by index so the
  // existing line keeps its shape and the new sample grows from the last one.
  const live = Math.abs(a.points.length - b.points.length) <= 2;
  const points = [];
  for (let i = 0; i < count; i++) {
    const fraction = i / Math.max(1, count - 1);
    points.push(live
      ? blend(a.points[Math.min(i, a.points.length - 1)], b.points[Math.min(i, b.points.length - 1)], t)
      : blend(sample(a.points, fraction), sample(b.points, fraction), t));
  }
  return { points, top: mix(a.top, b.top, t), span: mix(a.span, b.span, t), step: mix(a.step, b.step, t) };
}

/**
 * Merge consecutive slots into candles of `size` slots. The candle slot is
 * the bucket index, so the result uses an axis of 390 / size slots.
 * One-minute candles are under a point wide on a phone; five minutes stay readable.
 */
export function bucketBars(bars: readonly Bar[], size: number): Bar[] {
  const out: Bar[] = [];
  for (const bar of bars) {
    const slot = Math.floor(bar.slot / size);
    const last = out[out.length - 1];
    if (last?.slot === slot) {
      out[out.length - 1] = { ...last, end: bar.end, close: bar.close, high: Math.max(last.high, bar.high),
        low: Math.min(last.low, bar.low), partial: last.partial || bar.partial };
    } else {
      out.push({ ...bar, slot });
    }
  }
  return out;
}
