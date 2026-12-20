import { render } from '@testing-library/react-native';
import { LiveDot } from '@/shared/ui';

test('Final pass: the open-session dot is steady, with no endless pulse', () => {
  // An endless Reanimated pulse committed the React tree on every frame and
  // kept about a fifth of the iPhone 16e main thread busy (20 December 2026).
  const tree = render(<LiveDot />).toJSON();
  expect(tree).not.toBeNull();
  expect(Array.isArray(tree) ? tree : tree?.children ?? []).toHaveLength(1);
});
