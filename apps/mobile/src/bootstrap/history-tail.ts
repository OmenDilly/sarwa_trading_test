import type { QueryClient } from '@tanstack/react-query';
import { foldTick, historyKey, type Loaded, type Period } from '@/entities/history';
import { liveTrade, type QuoteStore } from '@/entities/quote';
import type { Source } from '@/shared/config';

const periods: Period[] = ['1D', '1W', '1Y'];

/**
 * The single writer of live trades into cached history.
 *
 * Each changed quote extends the cached series of its instrument once, for
 * every range already loaded. Readers (row sparkline, detail chart) never
 * write, so one trade causes one cache update and one redraw per reader.
 * Ranges not loaded yet are skipped; they arrive with fresh bars.
 */
export function foldTradesIntoHistory(quotes: QuoteStore, client: QueryClient, source: Source) {
  return quotes.store.subscribe((state, previous) => {
    for (const id in state.quotes) {
      const quote = state.quotes[id];
      if (quote === previous.quotes[id]) continue;
      const tick = liveTrade(quote);
      if (!tick) continue;
      for (const period of periods) {
        const key = historyKey(source, id, period, quote.epoch);
        const cached = client.getQueryData<Loaded>(key);
        if (!cached) continue;
        const next = foldTick(cached, tick);
        if (next !== cached) client.setQueryData(key, next);
      }
    }
  });
}
