import { StyleSheet } from 'react-native';
import { colors } from '../theme/palette';

export const styles = StyleSheet.create({
  box: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gain },
});
