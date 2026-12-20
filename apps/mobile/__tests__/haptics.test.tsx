import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { FavoriteButton } from '@/features/favorite';
import { History } from '@/widgets/history';
import { ListDock } from '@/widgets/stock-list';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { watchlistStorage } from '@/shared/lib';
import { haptics, Options } from '@/shared/ui';
import example from '../../../contracts/v1/history.demo.json';
import { QueryProvider } from './support/providers';

beforeEach(() => jest.clearAllMocks());
afterEach(() => jest.restoreAllMocks());

test('UX (M7): a segment change ticks once; pressing the selected segment does not', () => {
  const select = jest.fn();
  render(<Options values={['Line', 'Candles']} value="Line" select={select} />);
  fireEvent.press(screen.getByText('Line'));
  expect(Haptics.selectionAsync).not.toHaveBeenCalled();
  fireEvent.press(screen.getByText('Candles'));
  expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
  expect(select).toHaveBeenCalledWith('Candles');
});

test('W1 (M7): starring taps, and a failed save warns by touch as well as by alert', () => {
  render(<FavoriteButton id="demo-atls" symbol="ATLS" />);
  fireEvent.press(screen.getByLabelText('ATLS in Watchlist'));
  expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
  jest.spyOn(watchlistStorage, 'set').mockImplementation(() => { throw new Error('full'); });
  fireEvent.press(screen.getByLabelText('ATLS in Watchlist'));
  expect(Haptics.notificationAsync).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Error);
});

test('D1 (M7): chart inspection taps on start; ticks follow every bar when slow and thin out when fast', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(Response.json(example));
  render(<History id="demo-atls" source="demo" />, { wrapper: QueryProvider });
  const plot = await screen.findByLabelText('Line chart');
  fireEvent(plot, 'layout', { nativeEvent: { layout: { width: 366, height: 410 } } });
  jest.useFakeTimers();
  const move = (pageX: number, after: number) => {
    act(() => jest.advanceTimersByTime(after));
    fireEvent(plot, 'responderMove', { nativeEvent: { pageX } });
  };
  const ticks = () => jest.mocked(Haptics.selectionAsync).mock.calls.length;
  fireEvent(plot, 'responderGrant', { nativeEvent: { locationX: 20, pageX: 20 } });
  act(() => jest.advanceTimersByTime(260));
  expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Medium);
  expect(ticks()).toBe(0);
  // Owner on the iPhone (M7): a slow drag must tick on each new bar,
  // about every point on 1D, where a fixed 4-point step felt dead.
  for (let x = 21; x <= 26; x += 1) move(x, 120);
  expect(ticks()).toBeGreaterThanOrEqual(4);
  // A fast sweep over 60 points thins out to one tick per 4 points or fewer.
  const before = ticks();
  for (let x = 32; x <= 86; x += 6) move(x, 8);
  expect(ticks() - before).toBeLessThanOrEqual(15);
  expect(ticks() - before).toBeGreaterThanOrEqual(5);
  fireEvent(plot, 'responderRelease');
  jest.useRealTimers();
});

test('UX (M7): Android uses the system haptics engine, never the vibrator', () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  haptics.select();
  haptics.toggle(true);
  haptics.scrub();
  haptics.inspect();
  haptics.fail();
  haptics.open();
  haptics.cancel();
  expect(Haptics.performAndroidHapticsAsync).toHaveBeenCalledTimes(7);
  expect(Haptics.selectionAsync).not.toHaveBeenCalled();
  expect(Haptics.impactAsync).not.toHaveBeenCalled();
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
});

test('UX (M7): opening search taps; cancelling it gives the softer cancel feedback', () => {
  const props = { filter: 'all' as const, selectFilter: jest.fn(), query: '', setQuery: jest.fn(), setSearching: jest.fn() };
  const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
  const wrapper = ({ children }: React.PropsWithChildren) =>
    <SafeAreaProvider initialMetrics={metrics}>{children}</SafeAreaProvider>;
  const { rerender } = render(<ListDock {...props} searching={false} />, { wrapper });
  fireEvent.press(screen.getByLabelText('Search'));
  expect(Haptics.impactAsync).toHaveBeenLastCalledWith(Haptics.ImpactFeedbackStyle.Light);
  rerender(<ListDock {...props} searching />);
  fireEvent.press(screen.getByLabelText('Close search'));
  expect(Haptics.impactAsync).toHaveBeenLastCalledWith(Haptics.ImpactFeedbackStyle.Soft);
  expect(Haptics.impactAsync).toHaveBeenCalledTimes(2);
});
