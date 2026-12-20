import type { Period } from '@/entities/history';
import { useQuote } from '@/entities/quote';

/** The range the chart currently shows and the first open of that series. */
export type Shown = { period: Period; base?: number };

export const spans: Record<Period, string> = { '1D': 'Today', '1W': 'Past week', '1Y': 'Past year' };

/** 1D compares with the previous close. Longer ranges compare with the first open of the shown series. */
export function useChange(id: string, shown: Shown) {
  const quote = useQuote(id);
  const price = quote?.price ? Number(quote.price) : undefined;
  if (shown.period === '1D') {
    return quote?.price && quote.amount && quote.change
      ? { amount: Number(quote.amount), percent: Number(quote.change) } : undefined;
  }
  const { base } = shown;
  if (price === undefined || !base) return undefined;
  return { amount: price - base, percent: (price - base) / base * 100 };
}
