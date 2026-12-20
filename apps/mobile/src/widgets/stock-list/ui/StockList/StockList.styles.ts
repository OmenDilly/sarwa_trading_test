import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flexGrow: 1 },
  inset: { paddingHorizontal: 18 },
  empty: { flex: 1 },
  // Without a growing content area the empty state sits a third down the screen.
  emptyUnderBars: { paddingTop: 160 },
});
