import { bucketBars, layout, interpolateFrame, lineTone } from '@/widgets/history';
import type { Bar } from '@/entities/history';

const sample = (slot: number, close: number): Bar => ({
  slot, start: slot * 900000, end: (slot + 1) * 900000,
  open: close, low: close - 1, high: close + 1, close, partial: false,
});

test('D2: space sparse weekly observations and preserve missing intervals', () => {
  const frame = layout([sample(24, 1), sample(25, 2), sample(50, 3)], 300, 200, false);
  expect(frame.points[1].x).toBeGreaterThan(90);
  expect(frame.points[2].gap).toBe(true);
  expect(frame.points[1].gap).toBe(false);
});

test('D1/D2: day change drives the line and intermediate geometry follows the new range', () => {
  expect(lineTone(-1.69)).toBe('#FF7789');
  const a = layout([sample(0, 3), sample(1, 1)], 300, 200, false);
  const b = layout([sample(0, 10), sample(1, 11), sample(2, 12)], 300, 200, false);
  const mid = interpolateFrame(a, b, 0.5);
  expect(mid.top).toBeCloseTo((a.top + b.top) / 2);
  expect(mid.points[0].close).toBeCloseTo(100);
  expect(interpolateFrame(a, b, 1)).toEqual(b);
});

test('D1/S2: an appended live bar grows from the last point without reshaping the line', () => {
  const bars = [3, 9, 1, 8, 2, 7, 4, 10, 5, 6].map((close, slot) => sample(slot, close));
  const before = layout(bars, 300, 200, false);
  const after = layout([...bars, sample(10, 6)], 300, 200, false);
  const start = interpolateFrame(before, after, 0.001);
  expect(start.points).toHaveLength(11);
  before.points.forEach((point, i) => expect(start.points[i].close).toBeCloseTo(point.close, 0));
  expect(start.points[10].x).toBeCloseTo(before.points[9].x, 0);
});

test('D1/S2: 1D spans the whole session, so a new minute extends the line without moving older points', () => {
  const minute = (slot: number, close: number): Bar => ({
    slot, start: slot * 60000, end: (slot + 1) * 60000, open: close, low: close - 1, high: close + 1, close, partial: false,
  });
  const morning = [minute(0, 1), minute(1, 2), minute(149, 3)];
  const before = layout(morning, 406, 200, false, 390);
  const after = layout([...morning, minute(150, 2)], 406, 200, false, 390);
  // 390 one-minute slots across 390 points of plot width, centered in each slot.
  expect(before.points[0].x).toBeCloseTo(8.5);
  expect(before.points[2].x).toBeCloseTo(157.5);
  expect(after.points.slice(0, 3).map(p => p.x)).toEqual(before.points.map(p => p.x));
  expect(after.points[3].x).toBeCloseTo(158.5);
  expect(before.points[2].gap).toBe(true);
});

test('D1: 1D candles merge minutes into readable five-minute candles', () => {
  const minute = (slot: number, open: number, close: number): Bar => ({
    slot, start: slot * 60000, end: (slot + 1) * 60000, open, close,
    low: Math.min(open, close) - 1, high: Math.max(open, close) + 1, partial: false,
  });
  const candles = bucketBars([minute(0, 10, 11), minute(4, 11, 15), minute(5, 15, 14), minute(12, 14, 13)], 5);
  expect(candles).toEqual([
    { slot: 0, start: 0, end: 300000, open: 10, close: 15, high: 16, low: 9, partial: false },
    { slot: 1, start: 300000, end: 360000, open: 15, close: 14, high: 16, low: 13, partial: false },
    { slot: 2, start: 720000, end: 780000, open: 14, close: 13, high: 15, low: 12, partial: false },
  ]);
});
