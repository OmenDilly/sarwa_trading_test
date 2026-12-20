import { hasNativeBars } from '@/shared/ui';

// Appetize (M7): a reviewer link opened on iOS 18 showed the native search
// in the header over the title and no bottom toolbar. The toolbar with an
// integrated search field exists from iOS 26, so older iOS uses the app's dock.
test('native bars only on iOS 26 and later', () => {
  expect(hasNativeBars('ios', '26.0', true)).toBe(true);
  expect(hasNativeBars('ios', '27.3', true)).toBe(true);
  expect(hasNativeBars('ios', '18.2', true)).toBe(false);
  expect(hasNativeBars('ios', '17.2', true)).toBe(false);
  expect(hasNativeBars('android', 36, true)).toBe(false);
  expect(hasNativeBars('ios', '27.3', false)).toBe(false);
});
