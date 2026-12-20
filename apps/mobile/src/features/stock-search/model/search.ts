import type { Instrument } from '@/entities/instrument';

/** Trimmed, case-folded query. An empty result means "no search". */
export function normalizeQuery(query: string) {
  return query.trim().toLocaleLowerCase('en-US');
}

/**
 * Whether a stock matches the search: the symbol starts with the query, or the
 * company name contains it. Matching is case-insensitive and ignores outer spaces.
 */
export function matchesQuery(item: Pick<Instrument, 'symbol' | 'name'>, query: string) {
  const q = normalizeQuery(query);
  if (!q) return true;
  return item.symbol.toLocaleLowerCase('en-US').startsWith(q) || item.name.toLocaleLowerCase('en-US').includes(q);
}
