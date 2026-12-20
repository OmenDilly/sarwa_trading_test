import { StyleSheet } from 'react-native';
import { colors } from '@/shared/ui';

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.canvas,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.divider },
  // The whole row except the star opens detail, including the padding between rows.
  target: { flex: 1, paddingVertical: 11 },
  data: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  stacked: { flexDirection: 'column', alignItems: 'flex-start' },
  names: { flex: 1 },
  price: { minWidth: 78, alignItems: 'flex-end' },
  symbol: { color: colors.text, fontSize: 17, fontWeight: '600' },
  name: { color: colors.secondary, fontSize: 12, marginTop: 3 },
});
