import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useMemo, type PropsWithChildren } from 'react';
import { useSource } from '@/entities/instrument';
import { createQuoteStore, QuoteContext } from '@/entities/quote';
import { useWatchlistFailureAlert } from '@/features/favorite';
import { queryClient } from '@/shared/api';
import { foldTradesIntoHistory } from './history-tail';
import { useMarketSession } from './market-session';

/**
 * Application providers. Catalog, source and watchlist are global Zustand
 * stores (the watchlist hydrates from the device before first render); quotes get one store per source so a source change drops them all.
 */
export function Bootstrap({ children }: PropsWithChildren) {
  const source = useSource();
  const quotes = useMemo(() => createQuoteStore(source), [source]);
  useMarketSession(source, quotes);
  useWatchlistFailureAlert();
  useEffect(() => foldTradesIntoHistory(quotes, queryClient, source), [quotes, source]);
  return (
    <QueryClientProvider client={queryClient}>
      <QuoteContext.Provider value={quotes}>{children}</QuoteContext.Provider>
    </QueryClientProvider>
  );
}
