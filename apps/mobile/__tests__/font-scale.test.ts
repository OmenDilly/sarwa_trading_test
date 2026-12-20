import { fixedGlyph, segmentLayout } from '../src/shared/ui/controls/scale';

test('A11y (M7): Android segments grow with the font scale up to 1.5 times, labels stay inside', () => {
  expect(segmentLayout(1, 150)).toEqual({ width: 150, height: 48, fontSize: 14 });
  const large = segmentLayout(1.3, 172);
  expect(large.width).toBeCloseTo(223.6);
  expect(large.height).toBeCloseTo(55.2);
  // Compose scales sp by the system font scale: 14 sp at 1.3 shows as 18.2.
  expect(large.fontSize * 1.3).toBeCloseTo(18.2);
  // Beyond 1.5 the control stops growing and the label is held at 21.
  const largest = segmentLayout(2, 150);
  expect(largest).toMatchObject({ width: 225, height: 60 });
  expect(largest.fontSize * 2).toBeCloseTo(21);
});

test('A11y (M7): a font-drawn icon keeps its size at any font scale', () => {
  expect(fixedGlyph(21, 1)).toBe(21);
  expect(fixedGlyph(21, 2) * 2).toBeCloseTo(21);
});
