import type { Quote } from '../model/types';

/**
 * The quote as a chart sample, or undefined when it must not extend a chart:
 * no price, a closed session or a stale connection.
 */
export function liveTrade(quote: Quote | undefined) {
  if (!quote?.price || !quote.tradedAt || quote.closed || quote.stale) return undefined;
  return { at: Date.parse(quote.tradedAt), price: Number(quote.price) };
}
