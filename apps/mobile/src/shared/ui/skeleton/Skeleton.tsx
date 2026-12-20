import { useEffect } from 'react';
import { type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, Easing, makeMutable, ReduceMotion, useAnimatedStyle, withRepeat,
  withTiming } from 'react-native-reanimated';
import { styles } from './Skeleton.styles';

/** Opacity of the white placeholder at the quiet and the bright end of a breath. */
const QUIET = 0.05;
const BRIGHT = 0.09;
/** One breath in or out: slow enough to read as calm, not as activity. */
const BREATH = 1800;

/**
 * One clock for every placeholder on screen, so they breathe in step instead
 * of flickering out of phase as rows mount. It runs only while at least one
 * placeholder is mounted.
 */
const pulse = makeMutable(QUIET);
let mounted = 0;

function start() {
  if (mounted++ > 0) return;
  // With Reduce Motion on, the system setting skips the breath and the shape stays still.
  pulse.value = withRepeat(withTiming(BRIGHT, { duration: BREATH, easing: Easing.inOut(Easing.sin) }),
    -1, true, undefined, ReduceMotion.System);
}

function stop() {
  if (--mounted > 0) return;
  cancelAnimation(pulse);
  pulse.value = QUIET;
}

type Props = {
  width: DimensionValue;
  height: number;
  /** Corner radius; a pill by default. */
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * A barely visible stand-in for content that is still loading: a soft white
 * shape at a few percent opacity that breathes slowly. No shimmer sweeps
 * across it. Decorative for screen readers; the parent names what loads.
 */
export function Skeleton({ width, height, radius = height / 2, style }: Props) {
  useEffect(() => {
    start();
    return stop;
  }, []);
  const breathing = useAnimatedStyle(() => ({ opacity: pulse.value }));
  return (
    <Animated.View accessible={false} pointerEvents="none"
      style={[styles.shape, { width, height, borderRadius: radius }, breathing, style]} />
  );
}
