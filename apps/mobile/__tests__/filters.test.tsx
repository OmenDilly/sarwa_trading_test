import { FlatList, Platform } from 'react-native';
import { act, fireEvent } from '@testing-library/react-native';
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

test('S1/W1/W2: switch filters in one list, remove the last symbol and return to All Stocks', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(catalog));
  renderRouter({ _layout: Layout, '(markets)/index': Markets });
  await screen.findByText('ATLS');
  // The bottom-left toggle shows only saved stocks while it is on.
  const toggle = screen.getByRole('switch', { name: 'Watchlist only' });
  expect(toggle).not.toBeChecked();
  fireEvent.press(screen.getByLabelText('ATLS in Watchlist'));
  fireEvent.press(toggle);
  expect(await screen.findByText('ATLS')).toBeTruthy();
  expect(screen.queryByText('KITE')).toBeNull();
  expect(screen.getByRole('switch', { name: 'Watchlist only' })).toBeChecked();
  fireEvent.press(screen.getByLabelText('ATLS in Watchlist'));
  expect(await screen.findByText('Your watchlist is empty')).toBeTruthy();
  fireEvent.press(screen.getByText('All Stocks'));
  expect(await screen.findByText('KITE')).toBeTruthy();
  expect(screen.getByRole('switch', { name: 'Watchlist only' })).not.toBeChecked();
});

test('W1: a Watchlist shorter than the screen scrolls back to the top', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(catalog));
  const scroll = jest.spyOn(FlatList.prototype, 'scrollToOffset').mockImplementation(() => {});
  renderRouter({ _layout: Layout, '(markets)/index': Markets });
  await screen.findByText('ATLS');
  const list = () => screen.UNSAFE_getByType(FlatList).props;
  const at = (y: number) => ({ nativeEvent: { contentOffset: { x: 0, y } } });
  // The user scrolls down the full list, then saves a stock and shows the Watchlist.
  act(() => {
    list().onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 800 } } });
    list().onScrollBeginDrag(at(0));
    list().onScrollEndDrag(at(900));
  });
  fireEvent.press(screen.getByLabelText('ATLS in Watchlist'));
  fireEvent.press(screen.getByRole('switch', { name: 'Watchlist only' }));
  // One row no longer reaches the old offset, so the list returns to its top.
  act(() => list().onContentSizeChange(400, 120));
  expect(scroll).toHaveBeenCalledWith({ offset: 0, animated: true });
  // A list that still fills the screen keeps its position.
  scroll.mockClear();
  act(() => list().onContentSizeChange(400, 3000));
  expect(scroll).not.toHaveBeenCalled();
});
