import { quoteFlush } from './support/frame';
import frames from '../../../contracts/v1/stream.demo.json';
import { AppState, FlatList } from 'react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { act, fireEvent } from '@testing-library/react-native';
import catalog from '../../../contracts/v1/instruments.demo.json';
import Layout from '@/app/_layout';
import Markets from '@/app/(markets)/index';
import { colors } from '@/shared/ui';

const routes = { _layout: Layout, '(markets)/index': Markets };

const originalSocket = globalThis.WebSocket;
beforeEach(() => {
  globalThis.WebSocket = jest.fn(() => ({ close: jest.fn() })) as unknown as typeof WebSocket;
});
afterEach(() => {
  globalThis.WebSocket = originalSocket;
  jest.restoreAllMocks();
});

test('S1/R6: open Demo once, render the shared catalog without invented prices', async () => {
  const request = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(catalog));
  renderRouter(routes);
  expect(await screen.findByText('Atlas Labs')).toBeTruthy();
  expect(screen.getByText('KITE')).toBeTruthy();
  // The list is virtualized: only its first window of 12 rows (one screen) renders here.
  // Before the first snapshot each row shows a loading placeholder, never a price.
  expect(screen.getAllByLabelText('Price loading')).toHaveLength(12);
  expect(screen.queryByText(/^\$/)).toBeNull();
  expect(screen.getByText('Demo')).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(1);
  expect(request).toHaveBeenCalledWith('http://127.0.0.1:8787/v1/instruments?source=demo',
    expect.objectContaining({ signal: expect.anything() }));
});

test('R1: dispose each mount and cancel stale foreground requests', async () => {
  const request = jest.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
  const remove = jest.fn();
  const listen = jest.spyOn(AppState, 'addEventListener').mockReturnValue({ remove });
  for (let i = 0; i < 2; i++) {
    const view = renderRouter(routes);
    const notify = listen.mock.calls.at(-1)![1];
    await act(async () => notify('background'));
    expect(request.mock.calls.at(-1)![1]?.signal?.aborted).toBe(true);
    await act(async () => { notify('active'); notify('active'); });
    view.unmount();
    expect(request.mock.calls.at(-1)![1]?.signal?.aborted).toBe(true);
  }
  expect(remove).toHaveBeenCalledTimes(2);
  expect(request).toHaveBeenCalledTimes(4);
});

test.each([{...catalog, context:{source:'live'}}, {...catalog, instruments:[{}]}])(
  'R6: reject unexpected sources and malformed catalog entries', async (body) => {
    jest.spyOn(globalThis,'fetch').mockResolvedValue(Response.json(body));
    renderRouter(routes);
    expect(await screen.findByText('Demo catalog unavailable')).toBeTruthy();
    expect(screen.queryByText('ATLS')).toBeNull();
  });

test('R1: a retired request cannot replace the foreground catalog', async () => {
  let finish!: (value: Response) => void;
  const previous = new Promise<Response>(resolve => { finish = resolve; });
  jest.spyOn(globalThis, 'fetch')
    .mockReturnValueOnce(previous)
    .mockResolvedValueOnce(Response.json(catalog));
  const listen = jest.spyOn(AppState, 'addEventListener').mockReturnValue({ remove: jest.fn() });
  renderRouter(routes);
  const notify = listen.mock.calls.at(-1)![1];
  await act(async () => { notify('background'); notify('active'); });
  expect(await screen.findByText('ATLS')).toBeTruthy();
  await act(async () => { finish(Response.json({ ...catalog, instruments: [] })); });
  expect(screen.getByText('ATLS')).toBeTruthy();
});

test('R6: a failed read offers no fabricated prices or provider errors', async () => {
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('private details'));
  renderRouter(routes);
  expect(await screen.findByText('Demo catalog unavailable')).toBeTruthy();
  expect(screen.queryByText('private details')).toBeNull();
  expect(screen.queryByText('0.00')).toBeNull();
});

test('R6 (M7): a failed catalog read offers Retry, and Retry loads the list', async () => {
  jest.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValue(Response.json(catalog));
  renderRouter(routes);
  expect(await screen.findByText('Demo catalog unavailable')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('ATLS')).toBeTruthy();
});

test('S2/R6: Demo socket updates Markets and rejects foreign feed data', async () => {
  const original = globalThis.WebSocket;
  const send = jest.fn();
  const close = jest.fn();
  const socket = { send, close, onopen: () => {}, onmessage: (_event: { data: string }) => {} };
  globalThis.WebSocket = jest.fn(() => socket) as unknown as typeof WebSocket;
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(catalog));
  const view = renderRouter(routes);
  try {
    await screen.findByText('Atlas Labs');
    socket.onopen();
    const { subscriptionId } = JSON.parse(send.mock.calls[0][0]);
    const deliver = async (frame: object) => {
      await act(async () => {
        socket.onmessage({ data: JSON.stringify({ ...frame, subscriptionId }) });
        // Merged quote frames reach the store within one conflation interval.
        await quoteFlush();
      });
    };
    await deliver(frames[1]);
    expect(screen.getByText('$104.80')).toBeTruthy();
    await deliver(frames[2]);
    expect(screen.getByText('$105.10')).toBeTruthy();
    expect(screen.getByText('$218.92')).toBeTruthy();
    await deliver({ ...frames[3], quotes: [{ ...frames[3].quotes![0], freshness: 'unavailable',
      price: null, tradedAt: null, receivedAt: null }] });
    expect(screen.getByText('Unavailable')).toBeTruthy();
    await deliver({ ...frames[1], context: { ...frames[1].context, source: 'live', feed: 'iex' } });
    expect(close).toHaveBeenCalledTimes(1);
    // Owner decision (M7): the header says Stale once; rows keep the bare
    // price, dimmed, and screen readers hear "stale" on each one.
    const stale = screen.getByText('$218.92');
    expect(stale).toHaveStyle({ color: colors.secondary });
    expect(screen.getByLabelText('$218.92, stale')).toBeTruthy();
    expect(screen.queryByText(/· Stale$/)).toBeNull();
    expect(screen.getByText('Stale · Reconnecting…')).toBeTruthy();
  } finally {
    view.unmount();
    globalThis.WebSocket = original;
  }
});

test('S1/R6: long accessible name, fallback mark, filters and restricted source', async () => {
  // LUMA is last in the catalog; move it into the first rendered window.
  const luma = catalog.instruments.filter(item => item.symbol === 'LUMA');
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ ...catalog,
    instruments: [...luma, ...catalog.instruments.filter(item => item.symbol !== 'LUMA')] }));
  renderRouter(routes);
  expect(await screen.findByText('Luma Solar International Corporation')).toHaveProp('numberOfLines', 1);
  expect(screen.getByText('LU')).toBeTruthy();
  expect(screen.getByText('Live')).toBeDisabled();
});

test('R6: reject an unknown catalog ID', async () => {
  jest.spyOn(globalThis,'fetch').mockResolvedValue(Response.json({ ...catalog,
    instruments: [{ ...catalog.instruments[0], id: 'demo-bogus' }] }));
  renderRouter(routes);
  expect(await screen.findByText('Demo catalog unavailable')).toBeTruthy();
});

test('R1: switching back while Live loads cancels the old request', async () => {
  let finish!: (response: Response) => void;
  const pending = new Promise<Response>(resolve => { finish = resolve; });
  const request = jest.spyOn(globalThis, 'fetch').mockImplementation(async url => {
    if (String(url).includes('source=live')) return pending;
    return Response.json({ ...catalog, availableSources: ['demo', 'live'] });
  });
  renderRouter(routes);
  await screen.findByText('ATLS');
  fireEvent.press(screen.getByText('Live'));
  const signal = request.mock.calls.at(-1)?.[1]?.signal;
  expect(screen.queryByText('ATLS')).toBeNull();
  fireEvent.press(screen.getByText('Demo'));
  expect(signal?.aborted).toBe(true);
  await screen.findByText('ATLS');
  await act(async () => finish(Response.json({})));
  expect(screen.getByText('ATLS')).toBeTruthy();
});

test('S2/R1: a retired Demo socket cannot supply Live prices or trends', async () => {
  const socket = { close: jest.fn(), onmessage: (_event: { data: string }) => {} };
  const live = { ...catalog, context: { source: 'live', feed: 'iex' }, availableSources: ['demo', 'live'],
    instruments: [{ id: 'us-aapl', name: 'Apple Inc.', symbol: 'AAPL', currency: 'USD' }] };
  jest.mocked(globalThis.WebSocket).mockImplementationOnce(() => socket as unknown as WebSocket);
  jest.spyOn(globalThis, 'fetch').mockImplementation(async url => Response.json(
    String(url).includes('source=live') ? live : { ...catalog, availableSources: ['demo', 'live'] }));
  renderRouter(routes);
  await screen.findByText('ATLS');
  fireEvent.press(screen.getByText('Live'));
  expect(await screen.findByText('AAPL')).toBeTruthy();
  expect(socket.close).toHaveBeenCalledTimes(1);
  await act(async () => socket.onmessage({ data: JSON.stringify({ ...frames[1], subscriptionId: '1' }) }));
  expect(screen.queryByText('$104.80')).toBeNull();
  expect(screen.getAllByLabelText('Price loading').length).toBeGreaterThan(0);
});

test('S1: virtualize stocks beneath a fixed Markets header', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(catalog));
  renderRouter(routes);
  await screen.findByText('ATLS');
  const list = screen.UNSAFE_getByType(FlatList);
  expect(list.props.data).toHaveLength(24);
  for (const children of ['Markets', 'Demo', 'Waiting for prices…']) {
    expect(list.findAllByProps({ children })).toHaveLength(0);
  }
});

test('S1: search narrows the list by symbol or name and explains an empty result', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(catalog));
  renderRouter(routes);
  await screen.findByText('Atlas Labs');
  // Search starts collapsed into the bottom-right button.
  expect(screen.queryByLabelText('Search stocks')).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'Search' }));
  const field = await screen.findByLabelText('Search stocks');
  // JUNO is beyond the first rendered window, so it appears only through the search.
  fireEvent.changeText(field, '  juno ');
  expect(await screen.findByText('Juno Payments')).toBeTruthy();
  expect(screen.queryByText('Atlas Labs')).toBeNull();
  fireEvent.changeText(field, 'solar');
  expect(await screen.findByText('Luma Solar International Corporation')).toBeTruthy();
  fireEvent.changeText(field, 'zzz');
  expect(await screen.findByText('No stocks match “zzz”')).toBeTruthy();
  fireEvent.changeText(field, '');
  expect(await screen.findByText('Atlas Labs')).toBeTruthy();
  // Closing clears the query and returns the button.
  fireEvent.changeText(field, 'juno');
  fireEvent.press(screen.getByRole('button', { name: 'Close search' }));
  expect(await screen.findByText('Atlas Labs')).toBeTruthy();
  expect(screen.queryByLabelText('Search stocks')).toBeNull();
  expect(screen.getByRole('button', { name: 'Search' })).toBeTruthy();
});

test('R1: pull to refresh re-reads the catalog and reconnects without clearing the list', async () => {
  // A fresh response per read: a body can be consumed once.
  const request = jest.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json(catalog));
  renderRouter(routes);
  await screen.findByText('Atlas Labs');
  const sockets = (globalThis.WebSocket as unknown as jest.Mock).mock.results;
  const opened = sockets.length;
  const list = screen.UNSAFE_getByType(FlatList);
  await act(async () => { list.props.refreshControl.props.onRefresh(); });
  // The rows stay while the refresh runs; a loading state would unmount them.
  expect(screen.getByText('Atlas Labs')).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(2);
  expect((sockets[opened - 1].value as { close: jest.Mock }).close).toHaveBeenCalled();
  expect(sockets.length).toBe(opened + 1);
  expect(screen.UNSAFE_getByType(FlatList).props.refreshControl.props.refreshing).toBe(false);
});
