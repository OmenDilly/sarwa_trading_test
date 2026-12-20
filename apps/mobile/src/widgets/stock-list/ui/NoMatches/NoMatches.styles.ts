import { StyleSheet } from 'react-native';
import { colors } from '@/shared/ui';

export const styles = StyleSheet.create({
  box: { paddingTop: 48, alignItems: 'center', gap: 6 },
  title: { color: colors.text, fontSize: 17, fontWeight: '600', textAlign: 'center' },
  hint: { color: colors.secondary, fontSize: 14, textAlign: 'center' },
});
