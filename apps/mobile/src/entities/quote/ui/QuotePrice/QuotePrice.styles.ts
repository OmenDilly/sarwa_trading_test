import { StyleSheet } from 'react-native';
import { colors } from '@/shared/ui';

export const styles = StyleSheet.create({
  column: { alignItems: 'flex-end' },
  price: { color: colors.text, fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
  stale: { color: colors.secondary },
  change: { fontSize: 14, fontVariant: ['tabular-nums'], marginTop: 3 },
  // Placeholders sit where the price and change text would, so nothing moves when they arrive.
  pricePlaceholder: { marginVertical: 4 },
  changePlaceholder: { marginTop: 7, marginBottom: 2 },
  unavailable: { color: colors.secondary, fontSize: 12, marginTop: 3 },
});
