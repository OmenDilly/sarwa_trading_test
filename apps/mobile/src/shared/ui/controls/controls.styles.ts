import { StyleSheet } from 'react-native';
import { colors } from '../theme/palette';

export const styles = StyleSheet.create({
  track: { flexDirection: 'row', backgroundColor: colors.control, borderRadius: 25, padding: 3 },
  segment: { minWidth: 44, minHeight: 44, paddingHorizontal: 10, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: colors.accent },
  label: { fontWeight: '600', color: colors.text },
  disabledLabel: { color: colors.secondary },
  // Covers the disabled half so a tap can explain why Live is unavailable.
  explain: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '50%' },
  star: { fontSize: 27, color: colors.secondary },
  starSelected: { color: colors.favorite },
  glass: { backgroundColor: colors.control, borderRadius: 24 },
});
