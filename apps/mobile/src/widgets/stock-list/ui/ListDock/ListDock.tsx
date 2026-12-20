import { Keyboard, View } from 'react-native';
import { KeyboardStickyView } from 'react-native-keyboard-controller';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WatchlistToggle, type MarketFilter } from '@/features/market-filter';
import { SearchField } from '@/features/stock-search';
import { GlassButton, haptics } from '@/shared/ui';
import { styles } from './ListDock.styles';

type Props = {
  filter: MarketFilter;
  selectFilter: (next: MarketFilter) => void;
  query: string;
  setQuery: (next: string) => void;
  searching: boolean;
  setSearching: (open: boolean) => void;
};

const magnifier = { ios: 'magnifyingglass', android: 'search' };
const close = { ios: 'xmark', android: 'close' };
const motion = LinearTransition.duration(220);

/**
 * Floating bottom bar within thumb reach: the Watchlist toggle on the left,
 * search on the right. Search opens into a field across the bar. The bar
 * rides on top of the keyboard, frame by frame, via keyboard-controller.
 */
export function ListDock({ filter, selectFilter, query, setQuery, searching, setSearching }: Props) {
  const { bottom } = useSafeAreaInsets();
  function closeSearch() {
    haptics.cancel();
    Keyboard.dismiss();
    setQuery('');
    setSearching(false);
  }
  return (
    // While the keyboard is up, the home-indicator inset is under it: remove that padding.
    <KeyboardStickyView offset={{ opened: bottom }} pointerEvents="box-none"
      style={[styles.dock, { paddingBottom: bottom + 8 }]}>
      <WatchlistToggle value={filter} select={selectFilter} />
      {searching ? (
        <Animated.View key="field" entering={FadeIn.duration(180)} exiting={FadeOut.duration(120)} layout={motion}
          style={styles.grow}>
          {/* Dragging the list hides the keyboard; an empty field then closes too. */}
          <SearchField value={query} onChange={setQuery} onBlur={() => { if (!query.trim()) setSearching(false); }} />
        </Animated.View>
      ) : <View pointerEvents="none" style={styles.grow} />}
      <Animated.View key={searching ? 'close' : 'search'} entering={FadeIn.duration(160)} layout={motion}>
        {searching
          ? <GlassButton icon={close} label="Close search" onPress={closeSearch} />
          : <GlassButton icon={magnifier} label="Search" onPress={() => {
            haptics.open();
            setSearching(true);
          }} />}
      </Animated.View>
    </KeyboardStickyView>
  );
}
