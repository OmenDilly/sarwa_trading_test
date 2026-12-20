import { StyleSheet } from 'react-native';
import { colors } from '@/shared/ui';
import { HEADER } from './header';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { flex: 1, paddingHorizontal: 18, paddingTop: 10 },
  // Title row laid over the transparent navigation bar, aligned with the list's side padding.
  shade: { position: 'absolute', top: 0, left: 0, right: 0 },
  bar: { position: 'absolute', left: 18, right: 18, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between' },
  barTitle: { flexShrink: 1, justifyContent: 'center' },
  // Larger title after owner review (was 24).
  barTitleText: { fontSize: HEADER.title.fontSize, lineHeight: HEADER.title.lineHeight, fontWeight: '700',
    color: colors.text },
  header: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 14 },
  headerStacked: { flexDirection: 'column', alignItems: 'flex-start' },
  title: { fontSize: 34, fontWeight: '700', color: colors.text },
  titleLarge: { fontSize: 26 },
  meta: { color: colors.secondary, fontSize: 12, marginTop: 3 },
  failure: { alignItems: 'flex-start', gap: 12 },
  retry: { paddingHorizontal: 18, paddingVertical: 10, color: colors.text, fontSize: 15, fontWeight: '600' },
});
