import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useHistory, type Period, type Tick } from '@/entities/history';
import type { Source } from '@/shared/config';
import { Glass, Options } from '@/shared/ui';
import { styles } from './history.styles';
import { ChartSkeleton } from './ChartSkeleton/ChartSkeleton';
import { Plot } from './plot';

export { ChartSkeleton };
export { bucketBars, layout, interpolateFrame, lineTone } from './geometry';

type Selection = {
  direction?: number; id: string; source: Source; epoch?: string;
  /** Detail owns the range. The chart reports the shown range and its first open. */
  period?: Period; selectPeriod?: (period: Period) => void; report?: (period: Period, base?: number) => void;
  inspect?: (active: boolean) => void; touch?: (active: boolean) => void;
  /** Latest trade of an open session. It extends the shown series in place. */
  tick?: Tick;
  /** The page may own the mode, for example when it puts the controls in a native toolbar. */
  mode?: ChartMode; selectMode?: (mode: ChartMode) => void;
  /** False when the page shows the mode and range controls itself. */
  controls?: boolean;
};
export type ChartMode = 'Line' | 'Candles';

/**
 * Range and mode controls around the plot. Series come from the shared
 * TanStack Query cache, so a range seen once (or the 1D series the list
 * sparkline already loaded) opens without a request or a loading flash.
 * While a new range loads, the previous one stays drawn and selected.
 */
function Chart({ id, source, epoch, inspect, touch, direction, report, tick, controls = true, ...props }: Selection) {
  const [own, setOwn] = useState<Period>('1D');
  const period = props.period ?? own;
  const selectPeriod = props.selectPeriod ?? setOwn;
  const [ownMode, setOwnMode] = useState<ChartMode>('Line');
  const mode = props.mode ?? ownMode;
  const selectMode = props.selectMode ?? setOwnMode;
  const { data, isError, refetch } = useHistory({ source, id, period, epoch, tick, keepPrevious: true });
  const displayed = data?.period ?? period;
  const pending = !isError && (!data || displayed !== period);
  const showPlot = !isError && !!data && data.series.bars.length > 0;
  // Report a number, not the series, so live trades do not re-render the screen.
  const base = showPlot ? data.series.bars[0].open : undefined;
  useEffect(() => { report?.(displayed, base); }, [report, displayed, base]);
  return (
    <View style={styles.container}>
      {showPlot ? <Plot inspect={inspect} touch={touch} mode={mode} period={displayed}
        series={data.series} direction={direction} pending={pending} /> : !isError && pending ? <ChartSkeleton /> : (
        <View style={styles.placeholder}>
          <Text style={styles.message}>
            {isError ? 'History unavailable' : 'No history available'}
          </Text>
          {isError && <Glass><Pressable accessibilityRole="button" onPress={() => { void refetch(); }}>
            <Text style={styles.retry}>Retry</Text>
          </Pressable></Glass>}
        </View>
      )}
      {controls && <View style={styles.controls}>
        <Options<ChartMode> values={['Line', 'Candles']} value={mode} select={selectMode} />
        <Options<Period> values={['1D', '1W', '1Y']} value={showPlot ? displayed : period} select={selectPeriod} />
      </View>}
    </View>
  );
}

/** A new source, stock or stream epoch starts a fresh chart with no selection or gesture state. */
export function History(props: Selection) {
  return <Chart key={props.source + '/' + props.id + '/' + (props.epoch ?? '')} {...props} />;
}
