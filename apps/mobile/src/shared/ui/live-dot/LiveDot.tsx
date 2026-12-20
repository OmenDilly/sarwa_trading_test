import { View } from 'react-native';
import { styles } from './LiveDot.styles';

/**
 * Steady green dot shown next to an open session. The text beside it carries
 * the meaning. The owner removed the pulse on 20 December 2026: its endless
 * animation committed the React tree on every frame.
 */
export function LiveDot() {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={styles.box}>
      <View style={styles.dot} />
    </View>
  );
}
