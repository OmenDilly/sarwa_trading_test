import { View } from 'react-native';
import { Skeleton } from '@/shared/ui';
import { styles } from './ChartSkeleton.styles';

/** Gridlines of the empty plot, top to bottom. */
const LINES = [0, 1, 2, 3];

/**
 * The chart's frame before its series arrives: four hairline gridlines and
 * the three time labels, all at a few percent opacity and
 * breathing together. Nothing sweeps across it; the line simply draws over
 * the same frame when it loads.
 */
export function ChartSkeleton() {
  return (
    <View accessible accessibilityLabel="Loading history…" style={styles.frame}>
      {/* The strip above the plot stays empty, as on the drawn chart. */}
      <View style={styles.strip} />
      <View style={styles.plot}>
        {LINES.map(line => <Skeleton key={line} width="100%" height={1} radius={0} />)}
      </View>
      <View style={styles.axis}>
        <Skeleton width={30} height={8} />
        <Skeleton width={30} height={8} />
        <Skeleton width={30} height={8} />
      </View>
    </View>
  );
}
