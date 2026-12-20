import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import example from '../../../contracts/v1/history.demo.json';
import { History } from '@/widgets/history';
import { QueryProvider } from './support/providers';
import { decodeSeries } from '@/entities/history';

afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

test('D2/R5: validate source, instrument, resolution, basis and ordered OHLC', () => {
  const read = (fields: object) => decodeSeries({ ...example, series: { ...example.series, ...fields } }, 'demo', 'demo-atls', '1D');
  expect(read({}).bars).toHaveLength(150);
  const first = example.series.bars[0];
  for (const fields of [{ instrumentId: 'demo-kite' }, { interval: '15Min' }, { adjustment: 'raw' },
    { bars: [first, first] }, { bars: [{ ...first, high: '1' }] }, { coverage: 'empty' }]) {
    expect(() => read(fields)).toThrow();
  }
  expect(() => decodeSeries(example, 'live', 'demo-atls', '1D')).toThrow();
});

test('R4/D2: retry once, reuse bars, inspect with accessible controls and cancel drag', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce(Response.json(example));
  render(<History id="demo-atls" source="demo" />, { wrapper: QueryProvider });
  fireEvent.press(await screen.findByText('Retry'));
  const plot = await screen.findByLabelText('Line chart');
  fireEvent(plot, 'layout', { nativeEvent: { layout: { width: 366, height: 410 } } });
  fireEvent(plot, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
  expect(screen.getByText('$105.85')).toBeTruthy();
  fireEvent.press(screen.getByText('Candles'));
  expect(screen.queryByText('$105.85')).toBeNull();
  const candles = screen.getByLabelText('Candles chart');
  jest.useFakeTimers();
  fireEvent(candles, 'responderGrant', { nativeEvent: { locationX: 0, pageX: 10 } });
  act(() => jest.advanceTimersByTime(350));
  expect(screen.getByText(/O 105.93/)).toBeTruthy();
  fireEvent(candles, 'responderMove', { nativeEvent: { pageX: 900 } });
  expect(screen.getByText(/C 104.80/)).toBeTruthy();
  fireEvent(candles, 'responderTerminate');
  expect(screen.queryByText(/C 104.80/)).toBeNull();
  expect(fetch).toHaveBeenCalledTimes(2);
});

test('R5: retired ranges and symbols cannot replace an empty result', async () => {
  const pending: ((result: Response) => void)[] = [];
  jest.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(resolve => pending.push(resolve)));
  const view = render(<History id="demo-atls" source="demo" />, { wrapper: QueryProvider });
  fireEvent.press(screen.getByText('1W'));
  fireEvent.press(screen.getByText('1Y'));
  view.rerender(<History id="demo-luma" source="demo" />);
  expect(pending).toHaveLength(4);
  await act(async () => pending[3](Response.json({ ...example, series: { ...example.series,
    instrumentId: 'demo-luma', bars: [], coverage: 'empty', asOf: null } })));
  await act(async () => { pending.slice(0, 3).reverse().forEach(done => done(Response.json(example))); });
  expect(screen.getByText('No history available')).toBeTruthy();
  expect(screen.queryByLabelText('Line chart')).toBeNull();
});

test('D2: a weekly gap selects a real interval and keeps candles on annual switch', async () => {
  const series = example.series;
  const bar = series.bars[0];
  const weekly = { ...series, range: '1W', interval: '15Min', from: '2026-12-16T14:30:00Z',
    to: '2026-12-16T21:00:00Z', asOf: '2026-12-16T21:00:00Z', bars: [
      { ...bar, slot: 0, start: '2026-12-16T14:30:00Z', end: '2026-12-16T14:45:00Z' },
      { ...series.bars[6], slot: 25, start: '2026-12-16T20:45:00Z', end: '2026-12-16T21:00:00Z' },
    ] };
  const annual = { ...series, range: '1Y', interval: '1Day',
    bars: [{ ...bar, slot: 0, start: series.from, end: series.to }] };
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(Response.json(example))
    .mockResolvedValueOnce(Response.json({ ...example, series: weekly }))
    .mockResolvedValueOnce(Response.json({ ...example, series: annual }));
  render(<History id="demo-atls" source="demo" />, { wrapper: QueryProvider });
  await screen.findByLabelText('Line chart');
  fireEvent.press(screen.getByText('Candles'));
  fireEvent.press(screen.getByText('1W'));
  // The 1D plot stays on screen while 1W loads. Wait for the weekly series itself.
  await waitFor(() => expect(screen.getByLabelText('Candles chart')).not.toBeBusy());
  const plot = screen.getByLabelText('Candles chart');
  jest.useFakeTimers();
  fireEvent(plot, 'responderGrant', { nativeEvent: { locationX: 145, pageX: 145 } });
  act(() => jest.advanceTimersByTime(260));
  expect(screen.getByText(/15:45–16:00/)).toBeTruthy();
  fireEvent(plot, 'responderRelease');
  expect(screen.queryByText(/15:45–16:00/)).toBeNull();
  jest.useRealTimers();
  fireEvent.press(screen.getByText('1Y'));
  await screen.findByLabelText('Candles chart');
  expect(fetch.mock.calls.map(([url]) => String(url).split('range=')[1])).toEqual(['1D', '1W', '1Y']);
});

test('D2: revisit a loaded Demo period without a loading flash', async () => {
  const request = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(Response.json(example))
    .mockImplementation(() => new Promise(() => {}));
  render(<History source="demo" id="demo-atls" />, { wrapper: QueryProvider });
  await screen.findByLabelText('Line chart');
  fireEvent.press(screen.getByText('1W'));
  expect(screen.getByLabelText('Line chart')).toBeBusy();
  fireEvent.press(screen.getByText('1D'));
  expect(screen.getByLabelText('Line chart')).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(2);
});

test('D2: preserve the plot while a new period loads and keep the old range explicit', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(Response.json(example))
    .mockImplementation(() => new Promise(() => {}));
  render(<History source="demo" id="demo-atls" />, { wrapper: QueryProvider });
  const plot = await screen.findByLabelText('Line chart');
  fireEvent(plot, 'layout', { nativeEvent: { layout: { width: 366, height: 410 } } });
  fireEvent.press(screen.getByText('1W'));
  expect(screen.getByLabelText('Line chart')).toBe(plot);
  expect(screen.getByRole('radio', { name: '1D' })).toBeChecked();
  // Owner decision (M7): no loading text over the plot; the old range stays
  // selected and screen readers hear that the chart is busy.
  expect(screen.queryByText('Loading history…')).toBeNull();
  expect(screen.getByLabelText('Line chart')).toBeBusy();
});

test('D1/S2: a live trade becomes the newest inspectable sample', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(Response.json(example));
  const view = render(<History id="demo-atls" source="demo" />, { wrapper: QueryProvider });
  const plot = await screen.findByLabelText('Line chart');
  fireEvent(plot, 'layout', { nativeEvent: { layout: { width: 366, height: 410 } } });
  view.rerender(<History id="demo-atls" source="demo" tick={{ at: Date.parse(example.series.to) + 1, price: 104.6 }} />);
  fireEvent(screen.getByLabelText('Line chart'), 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
  expect(screen.getByText('$104.60')).toBeTruthy();
});

test('D2: a first load shows the chart frame placeholder, then the plot', async () => {
  let resolve: (response: Response) => void = () => {};
  jest.spyOn(globalThis, 'fetch').mockImplementationOnce(() => new Promise(r => { resolve = r; }));
  render(<History source="demo" id="demo-atls" />, { wrapper: QueryProvider });
  expect(screen.getByLabelText('Loading history…')).toBeTruthy();
  await act(async () => resolve(Response.json(example)));
  expect(await screen.findByLabelText('Line chart')).toBeTruthy();
  expect(screen.queryByLabelText('Loading history…')).toBeNull();
});

test('Final pass: axis prices draw in the chart canvas, not as animated text inputs', async () => {
  // On the iPhone 16e five animated TextInputs committed to the React tree on
  // every frame of a range morph and froze the main thread for 2.4 s.
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(example));
  const view = render(<History id="demo-atls" source="demo" />, { wrapper: QueryProvider });
  const plot = await screen.findByLabelText('Line chart');
  fireEvent(plot, 'layout', { nativeEvent: { layout: { width: 366, height: 410 } } });
  const { TextInput } = jest.requireActual<typeof import('react-native')>('react-native');
  expect(view.UNSAFE_queryAllByType(TextInput)).toHaveLength(0);
});
