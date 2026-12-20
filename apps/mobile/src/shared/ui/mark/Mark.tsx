import { useState } from 'react';
import { Text, View, type ImageSourcePropType } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Skeleton } from '../skeleton/Skeleton';
import { nativeUI } from '../controls/controlPlatform';
import { styles } from './Mark.styles';

// Exported at 3x from the approved Markets gallery, page 1.
/** Mark size and corner radius, shared with its placeholder. */
const MARK = 38;
const RADIUS = 13;

const marks: Record<string, ImageSourcePropType> = {
  NOVA: require('./marks/nova.png'),
  ATLS: require('./marks/atls.png'),
  PINE: require('./marks/pine.png'),
  KITE: require('./marks/kite.png'),
  MESA: require('./marks/mesa.png'),
  TIDE: require('./marks/tide.png'),
  ORBT: require('./marks/orbt.png'),
  LUMA: require('./marks/luma.png'),
};

/**
 * Company mark, or a two-letter monogram when no cleared asset exists. Decorative for screen readers.
 * The image decodes after the row appears, so a placeholder holds its place and the image fades in.
 */
export function Mark({ symbol }: { symbol: string }) {
  if (nativeUI && marks[symbol]) return <MarkImage source={marks[symbol]} />;
  return (
    <View accessible={false} style={styles.monogram}>
      <Text allowFontScaling={false} style={styles.initials}>{symbol.slice(0, 2)}</Text>
    </View>
  );
}

function MarkImage({ source }: { source: ImageSourcePropType }) {
  const [loaded, setLoaded] = useState(false);
  const opacity = useSharedValue(0);
  const shown = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <View accessible={false} style={styles.image}>
      {!loaded && <Skeleton width={MARK} height={MARK} radius={RADIUS} style={styles.cover} />}
      <Animated.Image accessible={false} source={source} style={[styles.image, styles.cover, shown]}
        onLoad={() => { setLoaded(true); opacity.set(withTiming(1, { duration: 180 })); }} />
    </View>
  );
}
