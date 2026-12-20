import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { type FlatList, type LayoutChangeEvent, RefreshControl, useWindowDimensions, View, type ListRenderItem, type NativeScrollEvent, type NativeSyntheticEvent,
  type ViewToken } from 'react-native';
import Animated, { type SharedValue, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MarketFilter } from '@/features/market-filter';
import { useMarketStore, type Instrument } from '@/entities/instrument';
import { useSavedIds } from '@/entities/watchlist';
import { emptyExiting, enteringAfter, remountOffscreen, rowExiting, rowKey, rowLayout } from '../../model/filter-motion';
import { matchesQuery, normalizeQuery } from '@/features/stock-search';
import { EmptyWatchlist } from '../EmptyWatchlist/EmptyWatchlist';
import { colors, TOOLBAR_CLEARANCE } from '@/shared/ui';
import { DOCK_CLEARANCE } from '../ListDock/ListDock.styles';
import { NoMatches } from '../NoMatches/NoMatches';
import { StockRow } from '../StockRow/StockRow';
import { styles } from './StockList.styles';

type Row = { item: Instrument; key: string };

type Props = {
  items: Instrument[];
  filter: MarketFilter;
  /** Search text from the dock or the native search bar. */
  query: string;
  /**
   * Bottom controls: the floating ListDock, or the native toolbar on iOS. It
   * receives the filter change that also prepares the row motion.
   */
  dock: (change: (next: MarketFilter) => void) => ReactElement;
  /**
   * True under iOS native bars: the list scrolls beneath the glass header and
   * toolbar, so it is the screen's scroll view, insets itself and pads its rows.
   */
  nativeBars: boolean;
  /**
   * Set from 0 to 1 over the first points the rows scroll under the header,
   * so the header shade appears only once a row is beneath it.
   */
  underHeader?: SharedValue<number>;
  /** Extra space above the first row under native bars, for a header taller than the navigation bar. */
  contentTop?: number;
  selectFilter: (next: MarketFilter) => void;
  onOpen: (id: string) => void;
};

const viewability = { itemVisiblePercentThreshold: 60 };
/** Scroll distance over which the header shade fades in. */
const SHADE_DISTANCE = 16;

/**
 * Virtualized stock list with the bottom dock (Watchlist toggle and search).
 * Search rows that do not match leave with the same fade as a filter change.
 *
 * Both filters render one list, so switching animates rows instead of swapping
 * screens: rows outside the Watchlist fade out, saved rows on screen glide to
 * the top and saved rows off screen fade in (see filter-motion.ts). Removing a
 * star inside Watchlist fades that row out and closes the gap.
 */
export function StockList({ items, filter, query: typed, dock, nativeBars, underHeader, contentTop = 0, selectFilter, onOpen }: Props) {
  // Typing stays responsive: the list catches up with the query at lower priority.
  const query = useDeferredValue(typed);
  const refreshing = useMarketStore(state => state.refreshing);
  const refresh = useMarketStore(state => state.refresh);
  const saved = useSavedIds();
  const { width, fontScale } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const compact = width / fontScale < 330;
  const showChart = width / fontScale >= 365;

  // Viewport facts are only needed when the filter changes, so refs avoid re-renders on scroll.
  const visible = useRef(new Set<string>());
  const offset = useRef(0);
  const [generations, setGenerations] = useState<Record<string, number>>({});
  // Rows present when the list first appears are content, not changes: they must not fade in.
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; }, []);

  const trackViewport = useCallback(({ viewableItems }: { viewableItems: ViewToken<Row>[] }) => {
    visible.current = new Set(viewableItems.map(token => token.item.item.id));
  }, []);
  const trackOffset = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    offset.current = event.nativeEvent.contentOffset.y;
  }, []);

  // A shorter list (Watchlist, search) can leave the old offset past its end,
  // showing empty space with the rows above the screen. scrollToOffset takes a
  // raw offset, and under the iOS header the top is negative (the automatic
  // inset), so the top is read where the user's first drag starts: the list
  // opens at its top. Before any drag the list has not moved.
  const list = useRef<FlatList<Row>>(null);
  const top = useRef<number | undefined>(undefined);
  const viewport = useRef(0);
  // The same top on the UI thread, for the header shade.
  const rest = useSharedValue(Number.NaN);
  const markTop = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (top.current !== undefined) return;
    top.current = event.nativeEvent.contentOffset.y;
    rest.set(top.current);
  }, [rest]);
  const shadeOnScroll = useAnimatedScrollHandler(event => {
    if (!underHeader || Number.isNaN(rest.get())) return;
    underHeader.set(Math.min(1, Math.max(0, (event.contentOffset.y - rest.get()) / SHADE_DISTANCE)));
  });
  const measure = useCallback((event: LayoutChangeEvent) => {
    viewport.current = event.nativeEvent.layout.height;
  }, []);
  const settle = useCallback((_width: number, height: number) => {
    if (top.current === undefined || !viewport.current) return;
    // Content that fits returns to the top; longer content to its end at most.
    // The content grows to the viewport, so fitting content is exactly as tall
    // as it. The automatic inset adds the home indicator below longer content.
    const end = height <= viewport.current + 1 ? top.current
      : Math.max(top.current, height - viewport.current + (nativeBars ? bottom : 0));
    if (offset.current <= end + 1) return;
    offset.current = end;
    list.current?.scrollToOffset({ offset: end, animated: true });
  }, [nativeBars, bottom]);

  const change = useCallback((next: MarketFilter) => {
    if (next === filter) return;
    if (next === 'watchlist') {
      setGenerations(current => remountOffscreen(current, Object.keys(saved), visible.current, offset.current));
    }
    selectFilter(next);
  }, [filter, saved, selectFilter]);
  const showAll = useCallback(() => change('all'), [change]);

  // Results follow each keystroke, so they swap instantly like system search;
  // gliding two dozen rows per letter is what made typing lag.
  const searching = normalizeQuery(query) !== '';
  const animate = !searching;
  const rows = useMemo(() => items
    .filter(item => (filter !== 'watchlist' || saved[item.id]) && matchesQuery(item, query))
    .map(item => ({ item, key: rowKey(item.id, generations) })), [filter, items, saved, generations, query]);

  // How many rows were on screen before this change decides whether joining rows wait.
  const [shownCount, setShownCount] = useState(rows.length);
  const [entering, setEntering] = useState(() => enteringAfter(rows.length));
  if (shownCount !== rows.length) {
    setShownCount(rows.length);
    setEntering(() => enteringAfter(shownCount));
  }

  const renderItem: ListRenderItem<Row> = useCallback(({ item: { item } }) => (
    <Animated.View entering={mounted.current && animate ? entering : undefined} exiting={animate ? rowExiting : undefined}>
      <StockRow id={item.id} symbol={item.symbol} name={item.name} compact={compact} showChart={showChart} onOpen={onOpen} />
    </Animated.View>
  ), [compact, showChart, onOpen, animate, entering]);

  return (
    <View style={styles.container}>
      <Animated.FlatList data={rows} keyExtractor={row => row.key} renderItem={renderItem}
        itemLayoutAnimation={animate ? rowLayout : undefined} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.secondary} />}
        // Each row draws a Skia sparkline and fades in on a filter change, so keep
        // one screen above and below: switching to All Stocks mounted all 24 rows at once.
        windowSize={3} initialNumToRender={12} maxToRenderPerBatch={4}
        onScroll={nativeBars ? shadeOnScroll : undefined} scrollEventThrottle={16}
        contentInsetAdjustmentBehavior={nativeBars ? 'automatic' : 'never'}
        // Under native bars the automatic insets surround the content, so it must
        // not also grow to the screen height: a short list would scroll by the insets.
        contentContainerStyle={nativeBars
          // The automatic inset already clears the home indicator; add the floating toolbar.
          ? [styles.inset, { paddingTop: contentTop, paddingBottom: TOOLBAR_CLEARANCE }]
          : [styles.content, { paddingBottom: bottom + DOCK_CLEARANCE }]}
        onViewableItemsChanged={trackViewport} viewabilityConfig={viewability}
        onScrollBeginDrag={markTop} onScrollEndDrag={trackOffset} onMomentumScrollEnd={trackOffset}
        // React Native clamps scrollToOffset to the plain content inset, which
        // excludes the automatic header inset: without this the top stays under the header.
        ref={list} onLayout={measure} onContentSizeChange={settle} scrollToOverflowEnabled
        keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        // The empty state fades out while the rows fade in, so the switch never shows a blank screen.
        ListEmptyComponent={<Animated.View exiting={emptyExiting}
          style={!nativeBars ? styles.empty : searching ? undefined : styles.emptyUnderBars}>
          {searching ? <NoMatches query={query.trim()} />
            : filter === 'watchlist' ? <EmptyWatchlist onShowAll={showAll} /> : null}
        </Animated.View>} />
      {dock(change)}
    </View>
  );
}
