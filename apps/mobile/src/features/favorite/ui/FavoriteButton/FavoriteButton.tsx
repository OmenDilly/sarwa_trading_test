import { Pressable } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withSequence, withSpring,
  withTiming } from 'react-native-reanimated';
import { useIsSaved } from '@/entities/watchlist';
import { Star } from '@/shared/ui';
import { useToggleFavorite } from '../../model/toggle';
import { styles } from './FavoriteButton.styles';

const pop = { damping: 9, stiffness: 420, mass: 0.6, reduceMotion: ReduceMotion.System };

/** Star toggle for one stock. Subscribes to this stock's membership only. */
export function FavoriteButton({ id, symbol }: { id: string; symbol: string }) {
  const saved = useIsSaved(id);
  const toggle = useToggleFavorite();
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  function press() {
    // Shrink instantly, then overshoot back. Reduce Motion skips straight to rest.
    scale.set(withSequence(withTiming(0.76, { duration: 0, reduceMotion: ReduceMotion.System }), withSpring(1, pop)));
    toggle(id);
  }
  return (
    <Pressable accessibilityRole="checkbox" accessibilityLabel={symbol + ' in Watchlist'}
      accessibilityState={{ checked: saved }} onPress={press} style={styles.target}>
      <Animated.View pointerEvents="none" style={animated}>
        <Star selected={saved} />
      </Animated.View>
    </Pressable>
  );
}
