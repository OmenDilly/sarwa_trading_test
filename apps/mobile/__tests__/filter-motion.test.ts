import { enteringAfter, remountOffscreen, rowEntering, rowEnteringNow, rowKey } from '@/widgets/stock-list/model/filter-motion';

test('W1: saved rows on screen glide, saved rows off screen or under a scrolled list fade in', () => {
  const visible = new Set(['demo-atls', 'demo-kite', 'demo-nova']);
  const saved = ['demo-kite', 'demo-luma'];
  const next = remountOffscreen({}, saved, visible, 0);
  // KITE is on screen and keeps its key, so it moves to the top.
  expect(rowKey('demo-kite', next)).toBe('demo-kite');
  // LUMA is below the fold and gets a new key, so it remounts and fades in.
  expect(rowKey('demo-luma', next)).toBe('demo-luma#1');
  // A scrolled list shifts all content when it shrinks: every saved row fades in.
  const scrolled = remountOffscreen(next, saved, visible, 120);
  expect(rowKey('demo-kite', scrolled)).toBe('demo-kite#1');
  expect(rowKey('demo-luma', scrolled)).toBe('demo-luma#2');
  // Unsaved rows are never touched.
  expect(rowKey('demo-atls', scrolled)).toBe('demo-atls');
});

test('W1: rows entering an empty list fade in at once; rows replacing others wait for them to leave', () => {
  // Leaving the empty Watchlist has nothing to wait for: a delay shows a blank screen.
  expect(enteringAfter(0)).toBe(rowEnteringNow);
  expect(enteringAfter(3)).toBe(rowEntering);
});
