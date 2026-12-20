import history from '../../../contracts/v1/history.demo.json';
import Detail from '@/app/stock/[id]';
import { quoteFlush } from './support/frame';
import frames from '../../../contracts/v1/stream.demo.json';

import { Platform } from 'react-native';
import { fireEvent, act } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import catalog from '../../../contracts/v1/instruments.demo.json';
import Layout from '@/app/_layout';
import Markets from '@/app/(markets)/index';

const originalSocket = globalThis.WebSocket;
beforeEach(() => {
  globalThis.WebSocket = jest.fn(() => ({ close: jest.fn() })) as unknown as typeof WebSocket;
});
afterEach(() => {
  globalThis.WebSocket = originalSocket;
  jest.restoreAllMocks();
});

const routes = { _layout: Layout, '(markets)/index': Markets, 'stock/[id]': Detail };

test('D1: reject an unknown ID without showing another stock', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(catalog));
  renderRouter(routes, { initialUrl: '/stock/demo-missing' });
  expect(await screen.findByText('Stock unavailable')).toBeTruthy();
  expect(screen.queryByText('Latest price')).toBeNull();
  fireEvent.press(screen.getByText('Back'));
  expect(await screen.findByText('ATLS')).toBeTruthy();
});

test.each([false, true])('D1/S2/R4: share ticks during history failure and return to the selected filter (saved %s)', async saved => {
  jest.replaceProperty(Platform, 'OS', 'android');
  let attempts = 0;
  jest.spyOn(globalThis, 'fetch').mockImplementation(async url => {
    if (String(url).includes('/history?')) {
      expect(String(url)).toContain('/demo-atls/history?source=demo&range=1D');
      if (!attempts++) throw new Error('Unavailable');
      return Response.json(history);
    }
    return Response.json(catalog);
  });
  const socket = { send: jest.fn(), close: jest.fn(), onopen() {}, onmessage(_event: { data: string }) {} };
  globalThis.WebSocket = jest.fn(() => socket) as unknown as typeof WebSocket;
  renderRouter(routes);
  await screen.findByText('ATLS');
  socket.onopen();
  const { subscriptionId } = JSON.parse(socket.send.mock.calls[0][0]);
  const deliver = (index: number) => act(async () => {
    socket.onmessage({ data: JSON.stringify({ ...frames[index], subscriptionId }) });
    // Merged quote frames reach the store within one conflation interval.
    await quoteFlush();
  });
  await deliver(1);
  if (saved) {
    fireEvent.press(screen.getByLabelText('ATLS in Watchlist'));
    fireEvent.press(screen.getByRole('switch', { name: 'Watchlist only' }));
  }
  fireEvent.press(await screen.findByText('ATLS'));
  expect(await screen.findByText('Latest price')).toBeTruthy();
  expect(screen.getByText('Atlas Labs')).toBeTruthy();
  expect(screen.getByText('$104.80')).toBeTruthy();
  expect(screen.getByText(/Dec 17.*12:00:00 ET/)).toBeTruthy();
  expect(screen.getByText('−$1.60 (−1.50%)')).toBeTruthy();
  expect(await screen.findByText('History unavailable')).toBeTruthy();
  await deliver(2);
  expect(screen.getByText('$105.10')).toBeTruthy();
  fireEvent.press(screen.getByText('Retry'));
  expect(await screen.findByLabelText('Line chart')).toBeTruthy();
  expect(screen.getByText('$105.10')).toBeTruthy();
  expect(globalThis.WebSocket).toHaveBeenCalledTimes(1);
  fireEvent.press(screen.getByLabelText('ATLS in Watchlist'));
  fireEvent.press(screen.getByText('Back'));
  if (saved) expect(await screen.findByText('Your watchlist is empty')).toBeTruthy();
  else {
    expect(await screen.findByText('$105.10')).toBeTruthy();
    expect(screen.getByLabelText('ATLS in Watchlist')).toBeChecked();
  }
});

test('D1: keep the header fixed and lock scrolling during chart inspection', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(globalThis, 'fetch').mockImplementation(async url =>
    Response.json(String(url).includes('/history?') ? history : catalog));
  renderRouter(routes);
  fireEvent.press(await screen.findByText('ATLS'));
  const plot = await screen.findByLabelText('Line chart');
  const content = screen.getByTestId('detail-content');
  expect(content.findAllByProps({ children: 'Back' })).toHaveLength(0);
  jest.useFakeTimers();
  try {
    fireEvent(plot, 'responderGrant', { nativeEvent: { locationX: 20, pageX: 20 } });
    act(() => jest.advanceTimersByTime(300));
    expect(content.props.scrollEnabled).toBe(false);
    fireEvent(plot, 'responderTerminate');
    expect(content.props.scrollEnabled).toBe(true);
  } finally { jest.useRealTimers(); }
});

test('D1/D2: the price change follows the selected period', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  const from = '2026-12-10T14:30:00Z';
  const bar = (slot: number, open: string, close: string) => {
    const start = Date.parse(from) + slot * 900000;
    return { slot, start: new Date(start).toISOString().replace('.000', ''),
      end: new Date(start + 900000).toISOString().replace('.000', ''),
      open, close, high: '110.00', low: '99.00', partial: false };
  };
  const weekly = { ...history, series: { ...history.series, range: '1W', interval: '15Min', from,
    bars: [bar(0, '100.00', '101.00'), bar(1, '101.00', '104.00')] } };
  jest.spyOn(globalThis, 'fetch').mockImplementation(async url => {
    if (!String(url).includes('/history?')) return Response.json(catalog);
    return Response.json(String(url).endsWith('range=1W') ? weekly : history);
  });
  const socket = { send: jest.fn(), close: jest.fn(), onopen() {}, onmessage(_event: { data: string }) {} };
  globalThis.WebSocket = jest.fn(() => socket) as unknown as typeof WebSocket;
  renderRouter(routes);
  await screen.findByText('ATLS');
  socket.onopen();
  const { subscriptionId } = JSON.parse(socket.send.mock.calls[0][0]);
  await act(async () => { socket.onmessage({ data: JSON.stringify({ ...frames[1], subscriptionId }) }); });
  fireEvent.press(screen.getByText('ATLS'));
  await screen.findByLabelText('Line chart');
  expect(screen.getByText('−$1.60 (−1.50%)')).toBeTruthy();
  expect(screen.getByText('Today')).toBeTruthy();
  fireEvent.press(screen.getByText('1W'));
  expect(await screen.findByText('+$4.80 (+4.80%)')).toBeTruthy();
  expect(screen.getByText('Past week')).toBeTruthy();
  // M6: Android keeps the mode control in the content; it must switch the chart.
  fireEvent.press(screen.getByText('Candles'));
  expect(await screen.findByLabelText('Candles chart')).toBeTruthy();
});
