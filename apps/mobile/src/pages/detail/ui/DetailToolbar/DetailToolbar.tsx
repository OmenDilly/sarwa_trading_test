import { Stack } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';
import type { Period } from '@/entities/history';
import type { ChartMode } from '@/widgets/history';
import { Options } from '@/shared/ui';

type Props = {
  mode: ChartMode;
  selectMode: (mode: ChartMode) => void;
  period: Period;
  selectPeriod: (period: Period) => void;
};

const MODES = { width: 112, height: 36 };
const RANGES = { width: 156, height: 36 };

/**
 * iOS 26 native bottom toolbar for the chart: the mode toggle on the left and
 * the range toggle on the right, each a native segmented control. Markets has
 * the same layout (Watchlist toggle left, search right), so UIKit morphs one
 * toolbar into the other on push and pop.
 *
 * A toolbar item sizes itself from its view's frame, so each control sits in
 * an explicitly sized view. The segmented control draws its own glass track,
 * so the shared toolbar background is hidden to avoid a second capsule.
 * Elements are memoized: a new element rebuilds the native item, which made
 * every control flash on each selection.
 */
export function DetailToolbar({ mode, selectMode, period, selectPeriod }: Props) {
  const modes = useMemo(() => (
    <View style={MODES}>
      <Options<ChartMode> values={['Line', 'Candles']} value={mode} select={selectMode} {...MODES} />
    </View>
  ), [mode, selectMode]);
  const ranges = useMemo(() => (
    <View style={RANGES}>
      <Options<Period> values={['1D', '1W', '1Y']} value={period} select={selectPeriod} {...RANGES} />
    </View>
  ), [period, selectPeriod]);
  return (
    <Stack.Toolbar placement="bottom">
      <Stack.Toolbar.View hidesSharedBackground>{modes}</Stack.Toolbar.View>
      <Stack.Toolbar.Spacer />
      <Stack.Toolbar.View hidesSharedBackground>{ranges}</Stack.Toolbar.View>
    </Stack.Toolbar>
  );
}
