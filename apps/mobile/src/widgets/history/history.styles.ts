import { StyleSheet } from 'react-native';
import { colors } from '@/shared/ui';

export const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 310, gap: 12 },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  message: { color: colors.secondary },
  retry: { padding: 16, color: colors.text },
  controls: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
});
