import { StyleSheet } from 'react-native';
import { colors } from '../theme/palette';

export const styles = StyleSheet.create({
  image: { width: 38, height: 38, borderRadius: 13 },
  cover: { position: 'absolute', top: 0, left: 0 },
  monogram: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.control,
    justifyContent: 'center', alignItems: 'center' },
  initials: { fontSize: 14, color: colors.secondary, fontWeight: '600' },
});
