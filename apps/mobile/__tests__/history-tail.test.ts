import { QueryClient } from '@tanstack/react-query';
import { foldTradesIntoHistory } from '../src/bootstrap/history-tail';
import { historyKey, type Loaded } from '@/entities/history';
import { createQuoteStore } from '@/entities/quote';

const minute = 60000;
const noon = Date.parse('2026-12-17T17:00:00Z');
const loaded: Loaded = { period: '1D', series: { partial: false, bars: [
  { slot: 149, start: noon - minute, end: noon, open: 104.79, high: 104.87, low: 104.74, close: 104.8, partial: false },
] } };

test('D1/S2: one trade writes the cached series once and repeats write nothing', () => {
  const client = new QueryClient();
  const key = historyKey('demo', 'demo-atls', '1D', 'a');
  client.setQueryData(key, loaded);
  const quotes = createQuoteStore('demo');
  const stop = foldTradesIntoHistory(quotes, client, 'demo');
  const write = jest.spyOn(client, 'setQueryData');
  const quote = { epoch: 'a', version: 1, price: '105.10', tradedAt: new Date(noon + 5000).toISOString() };
  quotes.apply('demo-atls', quote);
  expect(write).toHaveBeenCalledTimes(1);
  expect(client.getQueryData<Loaded>(key)?.series.bars.at(-1)).toMatchObject({ slot: 150, close: 105.1 });
  // A closed-session flag on the same trade changes the quote, not the chart.
  quotes.apply('demo-atls', { ...quote, closed: true });
  // Other instruments without cached history are skipped.
  quotes.apply('demo-kite', { ...quote, price: '218.92' });
  expect(write).toHaveBeenCalledTimes(1);
  // A reconnect starts a new epoch and the Demo clock restarts at noon. Its
  // trades must not touch the series extended under the old epoch.
  quotes.snapshot(new Map([['demo-atls', { ...quote, epoch: 'b', price: '99.00' }]]));
  expect(write).toHaveBeenCalledTimes(1);
  expect(client.getQueryData<Loaded>(key)?.series.bars.at(-1)?.close).toBe(105.1);
  stop();
  client.clear();
});
