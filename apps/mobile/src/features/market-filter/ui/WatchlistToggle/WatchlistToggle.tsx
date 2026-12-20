import { colors, GlassButton, haptics } from '@/shared/ui';
import type { MarketFilter } from '../../model/filter';

const star = { ios: 'star.fill', android: 'star' };
const outline = { ios: 'star', android: 'star' };

/**
 * Bottom-left switch between All Stocks and Watchlist. A filled yellow star
 * means only saved stocks are shown; an outline means all stocks.
 */
export function WatchlistToggle({ value, select }: { value: MarketFilter; select: (next: MarketFilter) => void }) {
  const on = value === 'watchlist';
  return <GlassButton label="Watchlist only" checked={on} icon={on ? star : outline}
    tint={on ? colors.favorite : colors.text} onPress={() => {
    haptics.select();
    select(on ? 'all' : 'watchlist');
  }} />;
}
