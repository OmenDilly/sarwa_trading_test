/** Which stocks the Markets list shows. The route owns the value (?filter=watchlist). */
export type MarketFilter = 'all' | 'watchlist';

export const filterLabels: Record<MarketFilter, 'All Stocks' | 'Watchlist'> = {
  all: 'All Stocks',
  watchlist: 'Watchlist',
};

export function parseFilter(value: unknown): MarketFilter {
  return value === 'watchlist' ? 'watchlist' : 'all';
}
