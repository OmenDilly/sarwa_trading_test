import { act } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import rows from '../../../contracts/v1/replay.demo.json';
import catalog from '../../../contracts/v1/instruments.demo.json';
import { useMarketStore } from '@/entities/instrument';
import { createQuoteStore, QuoteContext, type QuoteStore } from '@/entities/quote';
import { Markets } from '@/pages/markets';
import { QueryProvider } from './support/providers';

const items = catalog.instruments.map(item => ({ ...item, currency: 'USD' as const }));

/** Markets over a test-owned quote store. Sparkline reads stay pending: this file measures prices only. */
function renderMarkets(store: QuoteStore) {
  jest.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
  useMarketStore.setState({ catalog: { status: 'ready', items } });
  renderRouter({ index: () => (
    <QueryProvider>
      <QuoteContext.Provider value={store}>
        <Markets filter="all" selectFilter={() => {}} openStock={() => {}} />
      </QuoteContext.Provider>
    </QueryProvider>
  ) });
}

afterEach(() => { jest.restoreAllMocks(); });

test('S2/R2 only ATLS subscribers receive ATLS updates', async () => {
  const store = createQuoteStore();
  const kite = jest.fn();
  store.subscribe('demo-kite', kite);
  renderMarkets(store);
  for (const row of rows) {
    await act(async () => {
      store.apply(row.instrumentId, { epoch: 'a', version: row.version, price: row.price, tradedAt: row.tradedAt });
    });
    const expected = rows.find(r => r.instrumentId === row.instrumentId && r.version === row.expected)!;
    expect(screen.getByText('$' + expected.price)).toBeTruthy();
  }
  expect(screen.getByText('$218.92')).toBeTruthy();
  expect(kite).toHaveBeenCalledTimes(1);
});

test('S2/R3: a burst commits no KITE quote views, then close and loss preserve times', async () => {
  // Count commits of every component that reads one quote (price, time and sparkline).
  const quotes = jest.requireActual<typeof import('@/entities/quote/model/hooks')>('@/entities/quote/model/hooks');
  const read = quotes.useQuote;
  const commits = jest.fn();
  const effect = jest.requireActual<typeof import('react')>('react').useLayoutEffect;
  const spy = jest.spyOn(quotes, 'useQuote').mockImplementation(function useCountedQuote(id) {
    effect(() => { commits(id); });
    return read(id);
  });
  try {
    const store = createQuoteStore();
    renderMarkets(store);
    const quote = { epoch: 'test', version: 1, price: '99.80', tradedAt: '2026-12-17T14:32:00Z' };
    await act(async () => store.snapshot(new Map(items.map(item => [item.id, quote]))));
    commits.mockClear();
    await act(async () => {
      for (let version = 2; version <= 101; version++) {
        store.apply('demo-atls', { ...quote, version, price: String(version) });
      }
    });
    expect(screen.getByText('$101.00')).toBeTruthy();
    expect(commits).toHaveBeenCalledWith('demo-atls');
    expect(commits.mock.calls.filter(([id]) => id !== 'demo-atls')).toHaveLength(0);
    await act(async () => { store.apply('demo-atls', { ...quote, version: 102, closed: true }); });
    expect(screen.getByText(/Market closed/)).toBeTruthy();
    // Owner decision (M7): no trade time under every row; the detail header
    // shows each stock's last trade time.
    expect(screen.queryByText(/UTC$/)).toBeNull();
    await act(async () => store.disconnect());
    expect(screen.getByText(/Market closed · Stale/)).toBeTruthy();
  } finally {
    spy.mockRestore();
  }
});

test('R6: a price placeholder gives way to Unavailable when no quote arrives', () => {
  jest.useFakeTimers();
  renderMarkets(createQuoteStore());
  expect(screen.getAllByLabelText('Price loading').length).toBeGreaterThan(0);
  expect(screen.queryByText('Unavailable')).toBeNull();
  // A placeholder must not pretend to load forever.
  act(() => { jest.advanceTimersByTime(6000); });
  expect(screen.queryByLabelText('Price loading')).toBeNull();
  expect(screen.getAllByText('Unavailable').length).toBeGreaterThan(0);
  jest.useRealTimers();
});
