import { StyleSheet } from 'react-native';
import { BUTTON_SIZE } from '@/shared/ui';

/** Height the list must leave free under its last row, without the safe-area inset. */
export const DOCK_CLEARANCE = BUTTON_SIZE + 24;

export const styles = StyleSheet.create({
  // Floats over the list so rows scroll underneath the glass.
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingTop: 8 },
  grow: { flex: 1 },
});
