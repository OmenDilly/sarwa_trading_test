import rows from '../../../contracts/v1/replay.demo.json';
import { mergeQuote, type Quote } from '@/entities/quote';

test('S2/R2 delayed HTTP and duplicate leave the newer quote intact', () => {
  const book = new Map<string, Quote>();
  for (const row of rows) {
    const previous = book.get(row.instrumentId);
    const incoming = { price: row.price, tradedAt: row.tradedAt, version: row.version, epoch: 'a' };
    const result = mergeQuote(previous, incoming);
    expect(result.resync).toBe(false);
    expect(result.quote.version).toBe(row.expected);
    if (previous && row.version <= previous.version) expect(result.quote).toBe(previous);
    book.set(row.instrumentId, result.quote);
  }
  expect(book.get('demo-kite')?.price).toBe('218.92');
  const latest = book.get('demo-atls')!;
  expect(latest.price).toBe('104.60');
  expect(mergeQuote(latest, { ...latest, price: null })).toEqual({ quote: latest, resync: true });
  expect(mergeQuote(latest, { ...latest, epoch: 'old', version: 100 }).quote).toBe(latest);
});
