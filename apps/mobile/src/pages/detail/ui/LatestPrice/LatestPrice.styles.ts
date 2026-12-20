import { StyleSheet } from 'react-native';
import { colors } from '@/shared/ui';

export const styles = StyleSheet.create({
  // Tight inside, so the label, price and change read as one block.
  container: { gap: 4 },
  label: { color: colors.secondary, fontSize: 15 },
  price: { color: colors.text, fontWeight: '700', fontSize: 48, fontVariant: ['tabular-nums'] },
  changeRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  change: { fontSize: 17, fontWeight: '600' },
});
