import { StyleSheet } from 'react-native';
import { colors } from '@/shared/ui';

export const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  badge: { width: 94, height: 94, borderRadius: 47, backgroundColor: colors.control,
    alignItems: 'center', justifyContent: 'center' },
  glyph: { fontSize: 46, color: colors.favorite },
  title: { color: colors.text, fontSize: 17, fontWeight: '600' },
  hint: { color: colors.secondary, fontSize: 15 },
  link: { paddingHorizontal: 28, paddingVertical: 12, color: colors.link, fontSize: 17 },
});
