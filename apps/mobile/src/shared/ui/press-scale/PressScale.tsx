import { Pressable, type GestureResponderEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withSpring,
  withTiming } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const pressIn = { duration: 110, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.System };
const release = { damping: 18, stiffness: 320, mass: 0.7, reduceMotion: ReduceMotion.System };

type Props = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** Scale while held. Keep it subtle: the content must stay readable. */
  pressedScale?: number;
};

/**
 * Pressable feedback without dimming: the content shrinks slightly while held
 * and springs back on release. The animation runs on the UI thread, so a busy
 * JS thread (price ticks) cannot make it stutter.
 */
export function PressScale({ style, pressedScale = 0.97, onPressIn, onPressOut, ...props }: Props) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  function down(event: GestureResponderEvent) {
    scale.set(withTiming(pressedScale, pressIn));
    onPressIn?.(event);
  }
  function up(event: GestureResponderEvent) {
    scale.set(withSpring(1, release));
    onPressOut?.(event);
  }
  return <AnimatedPressable {...props} onPressIn={down} onPressOut={up} style={[style, animated]} />;
}
