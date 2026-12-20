import { Stack } from 'expo-router';
import { useEffect, useState, type ReactElement } from 'react';
import Animated, { type SharedValue, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { Platform, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCatalog, useMarketStore, useSource } from '@/entities/instrument';
import type { MarketFilter } from '@/features/market-filter';
import { ListDock, StockList } from '@/widgets/stock-list';
import { colors, Glass, nativeUI, Options } from '@/shared/ui';
import { MarketsToolbar } from '../MarketsToolbar/MarketsToolbar';
import { SessionStrip } from '../SessionStrip/SessionStrip';
import { HEADER } from './header';
import { styles } from './MarketsPage.styles';

type Props = {
  filter: MarketFilter;
  selectFilter: (next: MarketFilter) => void;
  openStock: (id: string) => void;
};

/** iOS draws the title, source switch, Watchlist toggle and search with native navigation bars. */
const nativeBars = nativeUI && Platform.OS === 'ios';

/**
 * The system header stays transparent and empty; the title row is ordinary
 * screen content laid over it. As header bar items, UIKit rebuilt the source
 * toggle on every return from Stock Detail, which made it flicker. Without bar
 * items the iOS 26 edge effect is too faint to separate rows from the title,
 * so the row brings its own fade (see `shade`).
 */
const nativeHeader = {
  headerShown: true, title: '', headerTransparent: true, headerShadowVisible: false, headerTintColor: colors.text,
  scrollEdgeEffects: { top: 'hidden' },
} as const;

/** Height of the title row, and of the fade below it where rows dissolve. */
const BAR = HEADER.bar;
/** The iOS 26 navigation bar under the status bar; the title row above is taller. */
const NAV_BAR = 54;
/** Space between the title row and the first row (owner review). */
const LIST_GAP = 16;
const FADE = 28;

const SOURCES = { width: 160, height: 36 };

/** One row over the header: title with the market session on the left, the source toggle on the right. */
function MarketsHeader({ sources, underHeader }: {
  sources: (size: typeof SOURCES) => ReactElement;
  underHeader: SharedValue<number>;
}) {
  const catalog = useCatalog();
  const first = catalog.status === 'ready' ? catalog.items[0]?.id : undefined;
  const { top } = useSafeAreaInsets();
  // Canvas behind the status bar and the title row, faded at its lower edge.
  // It appears only once rows scroll beneath it: at rest it would veil the first row.
  const solid = Math.round(((top + BAR) / (top + BAR + FADE)) * 100);
  const shade = `linear-gradient(to bottom, ${colors.canvas} ${solid}%, ${colors.canvas}00 100%)`;
  const shown = useAnimatedStyle(() => ({ opacity: underHeader.value }));
  return (
    <>
    <Animated.View pointerEvents="none"
      style={[styles.shade, { height: top + BAR + FADE, experimental_backgroundImage: shade }, shown]} />
    <View style={[styles.bar, { top, height: BAR }]} pointerEvents="box-none">
      <View style={styles.barTitle}>
        <Text accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={HEADER.title.maxScale}
          style={styles.barTitleText}>Markets</Text>
        {first && <SessionStrip id={first} compact />}
      </View>
      <View style={SOURCES}>{sources(SOURCES)}</View>
    </View>
    </>
  );
}

/** Ready catalog: session state above the animated list. Remounts per source, which also clears search. */
function Stocks({ status, underHeader, ...props }: Props & { status?: ReactElement; underHeader?: SharedValue<number> }) {
  const catalog = useCatalog();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const items = catalog.status === 'ready' ? catalog.items : [];
  if (!items.length) return <Text style={styles.meta}>No stocks available</Text>;
  // Under native bars the session state sits in the header with the title.
  return (
    <>
      {status}
      {!nativeBars && <SessionStrip id={items[0].id} />}
      <StockList items={items} filter={props.filter} selectFilter={props.selectFilter} onOpen={props.openStock}
      query={query} nativeBars={nativeBars} underHeader={underHeader} contentTop={BAR - NAV_BAR + LIST_GAP}
      dock={change => nativeBars
        ? <MarketsToolbar filter={props.filter} change={change} setQuery={setQuery} />
        : <ListDock filter={props.filter} selectFilter={change} query={query} setQuery={setQuery}
          searching={searching} setSearching={setSearching} />} />
    </>
  );
}

/** Markets: the source selector and title, then All Stocks or Watchlist. */
export function Markets(props: Props) {
  const status = useMarketStore(state => state.catalog.status);
  const source = useSource();
  const live = useMarketStore(state => state.live);
  const selectSource = useMarketStore(state => state.selectSource);
  const refresh = useMarketStore(state => state.refresh);
  const { fontScale } = useWindowDimensions();
  const underHeader = useSharedValue(0);
  // A new source starts a new list at its top.
  useEffect(() => { underHeader.set(0); }, [source, underHeader]);
  const sourceLabel = source === 'demo' ? 'Demo' : 'Live';
  const sources = (size?: { width: number; height: number }) => (
    <Options<'Demo' | 'Live'> values={['Demo', 'Live']} value={sourceLabel} {...size}
      disabled={live ? undefined : 'Live'} select={item => selectSource(item === 'Demo' ? 'demo' : 'live')} />
  );
  const notes = <>
    {source === 'live' && <Text style={styles.meta}>Live · IEX</Text>}
    {status === 'loading' && <Text style={styles.meta}>Loading catalog…</Text>}
    {status === 'error' && <View style={styles.failure}>
      <Text style={styles.meta}>{sourceLabel} catalog unavailable</Text>
      <Glass><Pressable accessibilityRole="button" onPress={refresh}>
        <Text style={styles.retry}>Retry</Text>
      </Pressable></Glass>
    </View>}
  </>;
  if (nativeBars) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={nativeHeader} />
        {status === 'ready' ? <Stocks key={source} {...props} status={notes} underHeader={underHeader} />
          : <SafeAreaView edges={['top']} style={[styles.content, { paddingTop: BAR + LIST_GAP }]}>{notes}</SafeAreaView>}
        {/* Last, so it draws over the rows scrolling beneath the header. */}
        <MarketsHeader sources={sources} underHeader={underHeader} />
      </View>
    );
  }
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <View style={styles.content}>
        <View style={[styles.header, fontScale > 1.2 && styles.headerStacked]}>
          <Text accessibilityRole="header" style={[styles.title, fontScale > 1.6 && styles.titleLarge]}>Markets</Text>
          {sources()}
        </View>
        {status === 'ready' ? <Stocks key={source} {...props} status={notes} /> : notes}
      </View>
    </SafeAreaView>
  );
}
