import { Stack, useNavigation } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Period } from '@/entities/history';
import { useInstrument, useMarketStore, useSource } from '@/entities/instrument';
import { useIsSaved } from '@/entities/watchlist';
import { FavoriteButton, useToggleFavorite } from '@/features/favorite';
import { ChartSkeleton, type ChartMode } from '@/widgets/history';
import { Mark, nativeUI, TOOLBAR_CLEARANCE } from '@/shared/ui';
import type { Shown } from '../../model/change';
import { headerOptions } from './header-options';
import { DetailChart } from '../DetailChart/DetailChart';
import { DetailToolbar } from '../DetailToolbar/DetailToolbar';
import { LatestPrice } from '../LatestPrice/LatestPrice';
import { SessionStatus } from '../SessionStatus/SessionStatus';
import { styles } from './DetailPage.styles';

/** iOS puts the chart controls in the native bottom toolbar, mirroring Markets. */
const nativeBars = nativeUI && Platform.OS === 'ios';

/**
 * The iOS 26 push reports its end after about 600 ms. Mounting the chart
 * then, plus its reveal, felt slow; mounting at once made the push stutter.
 * Halfway the screen is nearly in place, so the chart mounts there.
 */
const SETTLE_AFTER = 350;

/**
 * Whether the push has progressed far enough for the chart. It mounts then, so
 * its Skia drawing does not compete with the start of the transition. The
 * transition end, or the timer for screens that open without one, settles it.
 */
function useTransitionEnd() {
  const navigation = useNavigation();
  const [settled, setSettled] = useState(!nativeBars);
  useEffect(() => {
    if (settled) return;
    const done = () => setSettled(true);
    const timer = setTimeout(done, SETTLE_AFTER);
    const unsubscribe = navigation.addListener('transitionEnd' as never, done);
    return () => { clearTimeout(timer); unsubscribe(); };
  }, [navigation, settled]);
  return settled;
}

/** Stock Detail: identity, latest price and the history chart under a fixed header. */
export function Detail({ id, back }: { id: string; back: () => void }) {
  const stock = useInstrument(id);
  const loading = useMarketStore(state => state.catalog.status === 'loading');
  const source = useSource();
  const saved = useIsSaved(id);
  const toggle = useToggleFavorite();
  // Inspecting locks page scrolling; touching also blocks the back swipe.
  const [inspecting, setInspecting] = useState(false);
  const [touching, setTouching] = useState(false);
  const [period, selectPeriod] = useState<Period>('1D');
  const [mode, selectMode] = useState<ChartMode>('Line');
  const { bottom } = useSafeAreaInsets();
  const settled = useTransitionEnd();
  const [shown, setShown] = useState<Shown>({ period: '1D' });
  const report = useCallback((next: Period, base?: number) =>
    setShown(prev => prev.period === next && prev.base === base ? prev : { period: next, base }), []);
  const title = source === 'demo' ? 'Demo' : 'Live · IEX';
  const symbol = stock?.symbol;
  const favorite = useMemo(() => symbol ? <FavoriteButton id={id} symbol={symbol} /> : null, [id, symbol]);
  const options = useMemo(() => headerOptions({ id, title, symbol, saved, touching, favorite, back, toggle }),
    [id, title, symbol, saved, touching, favorite, back, toggle]);
  return (
    <SafeAreaView edges={nativeBars ? ['left', 'right'] : nativeUI ? ['bottom', 'left', 'right'] : undefined}
      style={styles.screen}>
      {nativeBars && stock && <DetailToolbar mode={mode} selectMode={selectMode} period={period} selectPeriod={selectPeriod} />}
      {nativeUI ? <Stack.Screen options={options} /> : (
        <View style={styles.bar}>
          <Pressable accessibilityRole="button" onPress={back} style={styles.back}>
            <Text style={styles.backLabel}>Back</Text>
          </Pressable>
          <SessionStatus id={id} source={title} />
          {favorite}
        </View>
      )}
      <ScrollView testID="detail-content" scrollEnabled={!inspecting} bounces={false}
        contentContainerStyle={[styles.content, nativeBars && { paddingBottom: bottom + TOOLBAR_CLEARANCE }]}>
        {stock ? <>
          <View style={styles.identity}>
            <Mark symbol={stock.symbol} />
            <View style={styles.names}>
              <Text accessibilityRole="header" style={styles.symbol}>{stock.symbol}</Text>
              <Text style={styles.meta}>{stock.name}</Text>
            </View>
          </View>
          <LatestPrice id={stock.id} shown={shown} />
          {settled ? <DetailChart id={stock.id} shown={shown} period={period} selectPeriod={selectPeriod} report={report}
            inspect={setInspecting} touch={setTouching} mode={mode} selectMode={selectMode}
            controls={!nativeBars} />
            : <View style={styles.chartSlot}><ChartSkeleton /></View>}
        </> : <Text style={styles.meta}>{loading ? 'Loading catalog…' : 'Stock unavailable'}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}
