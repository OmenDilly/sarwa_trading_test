import { Canvas, Path } from '@shopify/react-native-skia';
import { memo, useMemo } from 'react';
import { View } from 'react-native';
import { sampleCloses, useHistory } from '@/entities/history';
import { useSource } from '@/entities/instrument';
import { directionOf, useQuote } from '@/entities/quote';
import { Skeleton, toneOf } from '@/shared/ui';
import { styles } from './Sparkline.styles';
import { SPARKLINE, sparklinePath } from './sparkline-path';

/** Enough points for a 58-point-wide line; more would only cost path building. */
const POINTS = 48;

/**
 * Today's session for one stock, ending at the live price.
 *
 * It reads the same cached 1D series as the detail chart, so both always show
 * the same data; bootstrap folds each trade into it. There is no per-frame animation:
 * a trade redraws one small path, which keeps a list of rows cheap.
 * The color follows the daily change printed next to it.
 */
export const Sparkline = memo(function Sparkline({ id }: { id: string }) {
  const source = useSource();
  const quote = useQuote(id);
  // Wait for the first quote: before it the stream epoch, and so the cache key, is unknown.
  const { data } = useHistory({ source, id, period: '1D', enabled: !!quote, epoch: quote?.epoch,
    // A reconnect may bring a new epoch: keep the old line until the new one loads.
    keepPrevious: true });
  const closes = useMemo(() => data && sampleCloses(data.series.bars, POINTS), [data]);
  const path = useMemo(() => closes && closes.length > 1 ? sparklinePath(closes) : undefined, [closes]);
  // Until the series loads, a faint flat line holds the place where the trend will draw.
  if (!closes || !path) return <View style={[styles.box, styles.waiting]}>
    {!data && <Skeleton width={SPARKLINE.width} height={2} />}
  </View>;
  const direction = quote?.change !== undefined ? directionOf(quote.change)
    : Math.sign(closes[closes.length - 1] - closes[0]);
  return (
    <View style={styles.box} accessible accessibilityLabel="Today's trend">
      <Canvas style={styles.box}>
        <Path path={path} style="stroke" strokeWidth={1.75} strokeJoin="round" strokeCap="round" color={toneOf(direction)} />
      </Canvas>
    </View>
  );
});
