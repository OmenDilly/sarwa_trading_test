/** Market data source. Demo is synthetic; Live is IEX through the private server. */
export type Source = 'live' | 'demo';

/** Build-time default. Never switch sources silently at runtime. */
export const initialSource: Source = process.env.EXPO_PUBLIC_MARKET_SOURCE === 'live' ? 'live' : 'demo';

/** Every response carries its feed. A mismatch means data from the wrong source. */
export function feedOf(source: Source) {
  return source === 'live' ? 'iex' : 'synthetic';
}
