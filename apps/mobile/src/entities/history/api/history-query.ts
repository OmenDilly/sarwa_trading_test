import { queryOptions } from '@tanstack/react-query';
import { withDeadline } from '@/shared/api';
import type { Source } from '@/shared/config';
import type { Loaded, Period } from '../model/series';
import { readSeries } from './read-series';

/**
 * Cache key of one series, scoped to the stream epoch. A new epoch means the
 * server restarted its tape: Demo replays from noon again and Live may have
 * corrected bars, so a series extended under the old epoch must not be reused.
 * Otherwise new trades would fall before its last bar and be ignored.
 */
export const historyKey = (source: Source, id: string, period: Period, epoch?: string) =>
  ['history', source, id, period, epoch ?? null] as const;

/**
 * One series, shared by the stock row sparkline (1D) and the detail chart.
 * Bootstrap folds live trades into cached entries (see bootstrap/history-tail.ts).
 * Demo history is immutable for a session. Live re-reads every minute so
 * corrections and late bars replace the locally folded tail.
 */
export function historyQuery(source: Source, id: string, period: Period, epoch?: string) {
  return queryOptions({
    queryKey: historyKey(source, id, period, epoch),
    queryFn: async ({ signal }): Promise<Loaded> => ({
      period,
      series: await withDeadline(signal, 10000, inner => readSeries(source, id, period, inner)),
    }),
    staleTime: source === 'demo' ? Infinity : 60000,
    // Bars are replaced, never edited in place. Deep-comparing hundreds of bars
    // on every trade cost a full pass and still produced a new series object.
    structuralSharing: false,
    refetchInterval: source === 'live' ? 60000 : false,
  });
}
