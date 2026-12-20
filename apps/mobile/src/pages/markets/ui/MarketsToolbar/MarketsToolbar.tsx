import { Stack } from 'expo-router';
import type { MarketFilter } from '@/features/market-filter';
import { colors, haptics } from '@/shared/ui';

type Props = {
  filter: MarketFilter;
  change: (next: MarketFilter) => void;
  setQuery: (next: string) => void;
};

/**
 * iOS 26 native bottom toolbar: the Watchlist toggle on the left and the
 * system search on the right. SearchBarSlot places the UISearchController in
 * the toolbar, so the system draws the glass, expands the button into a field
 * above the keyboard and morphs these items into Stock Detail's toolbar.
 */
export function MarketsToolbar({ filter, change, setQuery }: Props) {
  const on = filter === 'watchlist';
  return (
    <>
      {/* Keep the header and the list in place while searching: results filter in the same list. */}
      <Stack.SearchBar placeholder="Search stocks" placement="integratedButton" allowToolbarIntegration
        hideNavigationBar={false} obscureBackground={false}
        autoCapitalize="none" hideWhenScrolling={false} textColor={colors.text} tintColor={colors.accent}
        onChangeText={event => setQuery(event.nativeEvent.text)} onFocus={haptics.open}
        onCancelButtonPress={() => {
          haptics.cancel();
          setQuery('');
        }}
        onClose={() => setQuery('')} />
      <Stack.Toolbar placement="bottom">
        <Stack.Toolbar.Button icon={on ? 'star.fill' : 'star'} selected={on} accessibilityLabel="Watchlist only"
          tintColor={on ? colors.favorite : colors.text} onPress={() => {
            haptics.select();
            change(on ? 'all' : 'watchlist');
          }} />
        <Stack.Toolbar.Spacer />
        <Stack.Toolbar.SearchBarSlot />
      </Stack.Toolbar>
    </>
  );
}
