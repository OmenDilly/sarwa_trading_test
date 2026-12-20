import { StyleSheet } from 'react-native';
import { colors } from '@/shared/ui';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  bar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8,
    paddingHorizontal: 16 },
  back: { padding: 12 },
  backLabel: { color: colors.text, fontSize: 17, fontWeight: '600' },
  // Holds the chart's place until it mounts, so nothing below moves.
  chartSlot: { flex: 1, minHeight: 310 },
  // Owner review: more air under the header and between the title, the price block and the chart.
  content: { flexGrow: 1, paddingHorizontal: 18, paddingTop: 20, paddingBottom: 8, gap: 28 },
  identity: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  names: { flex: 1 },
  symbol: { color: colors.text, fontWeight: '700', fontSize: 23 },
  meta: { color: colors.secondary, fontSize: 15 },
});
