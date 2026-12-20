import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withRepeat,
  withTiming } from 'react-native-reanimated';
import { styles } from './LiveDot.styles';

/** Green pulse shown next to an open session. The text beside it carries the meaning. */
export function LiveDot() {
  const pulse = useSharedValue(0);
  useEffect(() => {
    // System reduced motion skips the pulse and leaves the steady dot.
    pulse.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad),
      reduceMotion: ReduceMotion.System }), -1, false, undefined, ReduceMotion.System));
    return () => cancelAnimation(pulse);
  }, [pulse]);
  const halo = useAnimatedStyle(() => ({
    opacity: 0.5 * (1 - pulse.value),
    transform: [{ scale: 1 + pulse.value * 1.5 }],
  }));
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={styles.box}>
      <Animated.View style={[styles.dot, halo]} />
      <View style={styles.dot} />
    </View>
  );
}
