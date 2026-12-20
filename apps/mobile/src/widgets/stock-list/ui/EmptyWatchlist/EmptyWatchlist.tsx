import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Glass } from '@/shared/ui';
import { styles } from './EmptyWatchlist.styles';

/** Shown after the last favorite leaves, with a way back to the full list. */
export function EmptyWatchlist({ onShowAll }: { onShowAll: () => void }) {
  return (
    <Animated.View entering={FadeIn.duration(220).delay(160)} style={styles.container}>
      <View style={styles.badge}>
        <Text accessible={false} style={styles.glyph}>☆</Text>
      </View>
      <Text style={styles.title}>Your watchlist is empty</Text>
      <Text style={styles.hint}>Tap a star to follow a stock here.</Text>
      <Glass>
        <Pressable accessibilityRole="button" onPress={onShowAll}>
          <Text style={styles.link}>All Stocks</Text>
        </Pressable>
      </Glass>
    </Animated.View>
  );
}
