import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { parseFilter, type MarketFilter } from '@/features/market-filter';
import { Markets } from '@/pages/markets';

/** "/" shows All Stocks, "/?filter=watchlist" the Watchlist. The route owns the filter. */
export default function MarketsRoute() {
  const router = useRouter();
  const filter = parseFilter(useLocalSearchParams<{ filter?: string }>().filter);
  const selectFilter = useCallback((next: MarketFilter) =>
    router.setParams({ filter: next === 'watchlist' ? next : undefined }), [router]);
  const openStock = useCallback((id: string) => router.push({ pathname: '/stock/[id]', params: { id } }), [router]);
  return <Markets filter={filter} selectFilter={selectFilter} openStock={openStock} />;
}
