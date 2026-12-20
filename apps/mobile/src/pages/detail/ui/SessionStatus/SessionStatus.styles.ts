import { StyleSheet } from 'react-native';
import { colors } from '@/shared/ui';

export const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  state: { color: colors.text, fontSize: 15, fontWeight: '600' },
  caption: { color: colors.secondary, fontSize: 12, fontVariant: ['tabular-nums'] },
});
