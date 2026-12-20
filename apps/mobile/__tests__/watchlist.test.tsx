import { Alert, Platform } from 'react-native';
import { fireEvent, renderHook } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import catalog from '../../../contracts/v1/instruments.demo.json';
import example from '../../../contracts/v1/watchlist.example.json';
import Layout from '@/app/_layout';
import Markets from '@/app/(markets)/index';
import { createWatchlistStore, WATCHLIST_KEY, type WatchlistStorage } from '@/entities/watchlist';
import { useWatchlistFailureAlert } from '@/features/favorite';
import { watchlistStorage } from '@/shared/lib';

/** In-memory stand-in for the device store. A new store over the same map is a restart. */
function memory(initial?: string) {
  const values = new Map<string, string>();
  if (initial !== undefined) values.set(WATCHLIST_KEY, initial);
  const storage: WatchlistStorage = {
    getString: key => values.get(key),
    set: jest.fn((key: string, value: string) => { values.set(key, value); }),
  };
  return { storage, values };
}
const stored = (values: Map<string, string>) => JSON.parse(values.get(WATCHLIST_KEY)!);

test('W3: the v1 example hydrates as saved IDs', () => {
  const store = createWatchlistStore(memory(JSON.stringify(example)).storage);
  expect(Object.keys(store.getState().saved)).toEqual(['demo-atls', 'demo-kite']);
  expect(store.getState().failure).toBeUndefined();
});

test('W1/W3: a saved ID survives a restart as one entry', () => {
  const { storage, values } = memory();
  createWatchlistStore(storage).getState().toggle('demo-atls');
  expect(stored(values)).toEqual({ version: 1, ids: ['demo-atls'] });
  const restarted = createWatchlistStore(storage);
  expect(restarted.getState().saved).toEqual({ 'demo-atls': true });
  // Starring again after the restart removes it rather than adding a second copy.
  restarted.getState().toggle('demo-atls');
  expect(stored(values).ids).toEqual([]);
});

test('W2/W3: removing the last ID persists an empty Watchlist', () => {
  const { storage, values } = memory(JSON.stringify({ version: 1, ids: ['demo-atls'] }));
  const store = createWatchlistStore(storage);
  store.getState().toggle('demo-atls');
  expect(store.getState().saved).toEqual({});
  expect(stored(values)).toEqual({ version: 1, ids: [] });
  expect(createWatchlistStore(storage).getState().saved).toEqual({});
});

test.each([
  ['not JSON', '{"version":1,'],
  ['an unknown version', JSON.stringify({ version: 2, ids: ['demo-atls'] })],
  ['a non-array ids field', JSON.stringify({ version: 1, ids: 'demo-atls' })],
  ['a bare array', JSON.stringify(['demo-atls'])],
])('W3: storage holding %s starts empty and is replaced by the next change', (_, raw) => {
  const { storage, values } = memory(raw);
  const store = createWatchlistStore(storage);
  expect(store.getState().saved).toEqual({});
  expect(store.getState().failure).toBe('read');
  // Hydration never writes: the unreadable value stays until the user changes membership.
  expect(storage.set).not.toHaveBeenCalled();
  store.getState().toggle('demo-kite');
  expect(stored(values)).toEqual({ version: 1, ids: ['demo-kite'] });
});

test('W3: invalid and duplicate IDs are dropped while valid ones load', () => {
  const raw = JSON.stringify({ version: 1, ids: ['demo-atls', 42, '', 'DEMO ATLS', 'demo-atls', 'x'.repeat(65), 'us-aapl'] });
  const store = createWatchlistStore(memory(raw).storage);
  expect(Object.keys(store.getState().saved)).toEqual(['demo-atls', 'us-aapl']);
});

test('W3: a store that cannot be read starts empty', () => {
  const store = createWatchlistStore({ getString: () => { throw Error('locked'); }, set: jest.fn() });
  expect(store.getState().saved).toEqual({});
  expect(store.getState().failure).toBe('read');
});

test('W1/W3: a failed write keeps the last durable membership and reports it', () => {
  const { storage, values } = memory(JSON.stringify({ version: 1, ids: ['demo-atls'] }));
  const store = createWatchlistStore(storage);
  jest.mocked(storage.set).mockImplementationOnce(() => { throw Error('disk full'); });
  store.getState().toggle('demo-kite');
  expect(store.getState().saved).toEqual({ 'demo-atls': true });
  expect(store.getState().failure).toBe('write');
  expect(stored(values)).toEqual({ version: 1, ids: ['demo-atls'] });
  // The next successful change clears the report.
  store.getState().toggle('demo-kite');
  expect(store.getState().failure).toBeUndefined();
  expect(stored(values).ids).toEqual(['demo-atls', 'demo-kite']);
});

test('W3: an invalid ID is never saved', () => {
  const { storage } = memory();
  const store = createWatchlistStore(storage);
  store.getState().toggle('../etc');
  expect(store.getState().saved).toEqual({});
  expect(storage.set).not.toHaveBeenCalled();
});

test('W1/W3: Demo and Live IDs are kept apart and both persist', () => {
  const { storage, values } = memory();
  const store = createWatchlistStore(storage);
  store.getState().toggle('demo-atls');
  store.getState().toggle('us-aapl');
  store.getState().toggle('demo-atls');
  expect(stored(values).ids).toEqual(['us-aapl']);
});

describe('Markets', () => {
  const originalSocket = globalThis.WebSocket;
  beforeEach(() => {
    globalThis.WebSocket = jest.fn(() => ({ close: jest.fn() })) as unknown as typeof WebSocket;
    jest.replaceProperty(Platform, 'OS', 'android');
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(catalog));
  });
  afterEach(() => {
    globalThis.WebSocket = originalSocket;
    jest.restoreAllMocks();
  });

  test('W1: a star press saves without opening Stock Detail', async () => {
    const app = renderRouter({ _layout: Layout, '(markets)/index': Markets, 'stock/[id]': () => null });
    await screen.findByText('ATLS');
    fireEvent.press(screen.getByLabelText('ATLS in Watchlist'));
    expect(screen.getByLabelText('ATLS in Watchlist')).toBeChecked();
    expect(app.getPathname()).toBe('/');
  });

  test('W1: a failed save shows an alert and leaves the star off', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
        jest.spyOn(watchlistStorage, 'set').mockImplementation(() => { throw Error('disk full'); });
    renderRouter({ _layout: Layout, '(markets)/index': Markets });
    await screen.findByText('ATLS');
    fireEvent.press(screen.getByLabelText('ATLS in Watchlist'));
    expect(screen.getByLabelText('ATLS in Watchlist')).not.toBeChecked();
    expect(alert).toHaveBeenCalledWith('Watchlist not saved', expect.any(String));
  });
});

test('W3: unreadable storage at launch alerts once and starts empty', () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  // A store created over a bad value is a cold launch with unreadable storage.
  const store = createWatchlistStore(memory('{"version":1,').storage);
  const { rerender } = renderHook(() => useWatchlistFailureAlert(store));
  rerender({});
  expect(store.getState().saved).toEqual({});
  expect(alert).toHaveBeenCalledTimes(1);
  expect(alert).toHaveBeenCalledWith('Watchlist reset', expect.any(String));
  // The next change saves and does not alert again.
  store.getState().toggle('demo-atls');
  expect(alert).toHaveBeenCalledTimes(1);
  alert.mockRestore();
});
