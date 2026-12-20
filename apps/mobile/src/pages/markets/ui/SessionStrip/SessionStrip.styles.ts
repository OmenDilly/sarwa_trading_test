import { StyleSheet } from 'react-native';
import { colors } from '@/shared/ui';
import { HEADER } from '../MarketsPage/header';

export const styles = StyleSheet.create({
  strip: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: -6, marginBottom: 6 },
  compact: { marginTop: 0, marginBottom: 0, gap: 5 },
  label: { color: colors.secondary, fontSize: 13 },
  compactLabel: { fontSize: HEADER.session.fontSize, lineHeight: HEADER.session.lineHeight },
});
