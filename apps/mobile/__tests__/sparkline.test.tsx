// Load the app before expo-router/testing-library, which swaps in a partial Reanimated mock.
import Detail from '@/app/stock/[id]';
import Layout from '@/app/_layout';
import Markets from '@/app/(markets)/index';
import { historyKey, type Loaded } from '@/entities/history';
import { queryClient } from '@/shared/api';
import { quoteFlush } from './support/frame';
import frames from '../../../contracts/v1/stream.demo.json';
import history from '../../../contracts/v1/history.demo.json';
import catalog from '../../../contracts/v1/instruments.demo.json';
import { Platform } from 'react-native';
import { act, fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

const originalSocket = globalThis.WebSocket;
afterEach(() => {
  globalThis.WebSocket = originalSocket;
  jest.restoreAllMocks();
});

test('S1/D1: the row sparkline draws today\'s session, extends it with trades and shares it with detail', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  const request = jest.spyOn(globalThis, 'fetch').mockImplementation(async url => {
    if (!String(url).includes('/history?')) return Response.json(catalog);
    if (!String(url).includes('/demo-atls/')) return new Promise(() => {});
    return Response.json(history);
  });
  const socket = { send: jest.fn(), close: jest.fn(), onopen() {}, onmessage(_event: { data: string }) {} };
  globalThis.WebSocket = jest.fn(() => socket) as unknown as typeof WebSocket;
  renderRouter({ _layout: Layout, '(markets)/index': Markets, 'stock/[id]': Detail });
  await screen.findByText('ATLS');
  // No quote yet: rows request no history.
  expect(request.mock.calls.filter(([url]) => String(url).includes('/history?'))).toHaveLength(0);
  socket.onopen();
  const { subscriptionId } = JSON.parse(socket.send.mock.calls[0][0]);
  const deliver = (index: number) => act(async () => {
    socket.onmessage({ data: JSON.stringify({ ...frames[index], subscriptionId }) });
    // Merged quote frames reach the store within one conflation interval.
    await quoteFlush();
  });
  await deliver(1);
  expect(await screen.findAllByLabelText("Today's trend")).toHaveLength(1);
  const reads = () => request.mock.calls.filter(([url]) => String(url).includes('/demo-atls/history?'));
  expect(reads()).toHaveLength(1);
  expect(String(reads()[0][0])).toContain('range=1D');

  // The next trade opens a new minute and ends the cached series at the live price.
  await deliver(2);
  const epoch = frames[1].quotes![0].revision.epoch;
  const cached = queryClient.getQueryData<Loaded>(historyKey('demo', 'demo-atls', '1D', epoch))!;
  expect(cached.series.bars.at(-1)?.close).toBe(105.1);
  expect(cached.series.bars).toHaveLength(history.series.bars.length + 1);

  // Detail opens on the same series without another request or a loading state.
  fireEvent.press(screen.getByText('ATLS'));
  expect(await screen.findByLabelText('Line chart')).toBeTruthy();
  expect(screen.queryByText('Loading history…')).toBeNull();
  expect(screen.queryByLabelText('Loading history…')).toBeNull();
  expect(reads()).toHaveLength(1);
});
