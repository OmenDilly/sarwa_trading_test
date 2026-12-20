import { StyleSheet } from 'react-native';

// Positions match the drawn plot (plot.tsx): a 40-point strip, then the plot
// 14 points below it with 48 points kept for the price labels, then the times.
export const styles = StyleSheet.create({
  frame: { flex: 1, minHeight: 220 },
  strip: { height: 40, justifyContent: 'center' },
  plot: { flex: 1, marginTop: 14, marginRight: 48, justifyContent: 'space-between', paddingVertical: 8 },
  axis: { flexDirection: 'row', justifyContent: 'space-between', marginRight: 48, marginTop: 14, marginBottom: 4 },
});
