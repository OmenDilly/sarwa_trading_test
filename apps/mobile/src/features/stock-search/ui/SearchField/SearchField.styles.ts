import { StyleSheet } from 'react-native';
import { BUTTON_SIZE, colors } from '@/shared/ui';

export const styles = StyleSheet.create({
  // Same height as the round buttons beside it, so the bottom bar reads as one row.
  field: { flexDirection: 'row', alignItems: 'center', gap: 8, height: BUTTON_SIZE, paddingHorizontal: 16 },
  input: { flex: 1, height: BUTTON_SIZE, color: colors.text, fontSize: 17, padding: 0 },
});
