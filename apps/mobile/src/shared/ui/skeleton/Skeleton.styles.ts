import { StyleSheet } from 'react-native';
import { colors } from '../theme/palette';

export const styles = StyleSheet.create({
  // White at the animated opacity: on the black canvas it reads as a faint gray.
  shape: { backgroundColor: colors.text },
});
