import frames from '../../../contracts/v1/stream.demo.json';
import { createQuoteStore } from '@/entities/quote';
import { connectMarket } from '../src/bootstrap/stream';

function socket() {
  return { send: jest.fn(), close: jest.fn(), onopen: () => {}, onclose: () => {},
    onmessage: (_event: { data: string }) => {} };
}

test('R1/S2: reconnect once, ignore old callbacks and require a complete snapshot', () => {
  jest.useFakeTimers();
  const store = createQuoteStore();
  const first = socket();
  const second = socket();
  const open = jest.fn().mockReturnValueOnce(first).mockReturnValueOnce(second);
  const stop = connectMarket(frames[0].instrumentIds!, store, open);
  first.onopen();
  const deliver = (s: typeof first, index: number, id = JSON.parse(s.send.mock.calls[0][0]).subscriptionId) =>
    s.onmessage({ data: JSON.stringify({ ...frames[index], subscriptionId: id }) });
  deliver(first, 1);
  deliver(first, 2);
  expect(store.read('demo-atls')?.price).toBe('105.10');
  first.onclose();
  first.onclose();
  expect(store.read('demo-atls')?.stale).toBe(true);
  jest.advanceTimersByTime(2000);
  second.onopen();
  expect(second.send).toHaveBeenCalledTimes(1);
  deliver(first, 3);
  deliver(second, 1, 'wrong');
  expect(store.read('demo-atls')?.stale).toBe(true);
  expect(store.read('demo-atls')?.price).toBe('105.10');
  deliver(second, 1);
  expect(store.read('demo-atls')?.price).toBe('104.80');
  expect(store.read('demo-atls')?.stale).toBeFalsy();
  stop();
  second.onclose();
  jest.runAllTimers();
  expect(open).toHaveBeenCalledTimes(2);
  jest.useRealTimers();
});

test('R3: normal close preserves price and time without marking the socket stale', () => {
  const store = createQuoteStore();
  const ws = socket();
  const stop = connectMarket(['us-test', 'us-other'], store, jest.fn().mockReturnValue(ws), 'live');
  ws.onopen();
  const frame = frames[1];
  for (const state of ['open', 'closed']) {
    ws.onmessage({ data: JSON.stringify({ ...frame, subscriptionId: '1',
      context: { ...frame.context, source: 'live', feed: 'iex', market: { state } },
      quotes: frame.quotes!.slice(0, 2).map((q, i) => ({ ...q, price: '104.8', instrumentId: i ? 'us-other' : 'us-test' })),
    }) });
  }
  expect(store.read('us-test')).toMatchObject({ price: '104.8', closed: true,
    tradedAt: frame.quotes![0].tradedAt });
  expect(store.read('us-test')?.stale).toBeFalsy();
  stop();
});

test('R1: a deliberate refresh hands over without marking prices stale', () => {
  const store = createQuoteStore();
  const ws = socket();
  const stop = connectMarket(frames[0].instrumentIds!, store, jest.fn().mockReturnValue(ws));
  ws.onopen();
  ws.onmessage({ data: JSON.stringify({ ...frames[1], subscriptionId: '1' }) });
  // Pull to refresh replaces the socket at once: "Stale" would flash on every row.
  stop({ stale: false });
  expect(ws.close).toHaveBeenCalled();
  expect(store.read('demo-atls')).toMatchObject({ price: '104.80' });
  expect(store.read('demo-atls')?.stale).toBeFalsy();
});

test('R1 (M6): two interruptions keep prices stale, back off, then restore one set', () => {
  jest.useFakeTimers();
  jest.spyOn(Math, 'random').mockReturnValue(1);
  const store = createQuoteStore();
  const sockets = [socket(), socket(), socket()];
  const open = jest.fn();
  sockets.forEach(s => open.mockReturnValueOnce(s));
  const stop = connectMarket(frames[0].instrumentIds!, store, open);
  const deliver = (s: ReturnType<typeof socket>, index: number) =>
    s.onmessage({ data: JSON.stringify({ ...frames[index],
      subscriptionId: JSON.parse(s.send.mock.calls[0][0]).subscriptionId }) });
  sockets[0].onopen();
  deliver(sockets[0], 1);
  sockets[0].onclose();
  expect(store.read('demo-atls')?.stale).toBe(true);
  jest.advanceTimersByTime(500);
  expect(open).toHaveBeenCalledTimes(2);
  // The second socket drops before its snapshot: the delay doubles.
  sockets[1].onclose();
  jest.advanceTimersByTime(999);
  expect(open).toHaveBeenCalledTimes(2);
  jest.advanceTimersByTime(1);
  expect(open).toHaveBeenCalledTimes(3);
  expect(store.read('demo-atls')?.stale).toBe(true);
  sockets[2].onopen();
  deliver(sockets[2], 1);
  expect(store.read('demo-atls')).toMatchObject({ price: '104.80' });
  expect(store.read('demo-atls')?.stale).toBeFalsy();
  expect(sockets[2].send).toHaveBeenCalledTimes(1);
  stop();
  jest.runAllTimers();
  expect(open).toHaveBeenCalledTimes(3);
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test('R1 (M6): going to the background during backoff opens no further socket', () => {
  jest.useFakeTimers();
  const store = createQuoteStore();
  const ws = socket();
  const open = jest.fn().mockReturnValue(ws);
  const stop = connectMarket(frames[0].instrumentIds!, store, open);
  ws.onopen();
  ws.onclose();
  stop();
  jest.runAllTimers();
  expect(open).toHaveBeenCalledTimes(1);
  jest.useRealTimers();
});
