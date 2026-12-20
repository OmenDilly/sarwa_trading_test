import { extendSeries, type Series } from '@/entities/history';

const minute = 60000;
const noon = Date.parse('2026-12-17T17:00:00Z');
const series: Series = { partial: false, bars: [
  { slot: 149, start: noon - minute, end: noon, open: 104.79, high: 104.87, low: 104.74, close: 104.8, partial: false },
] };

test('D1/S2: live trades extend the intraday chart', () => {
  const tick = (offset: number, price: number) => ({ at: noon + offset, price });
  const first = extendSeries(series, '1D', tick(1, 104.6));
  expect(first.bars).toHaveLength(2);
  expect(first.bars[1]).toMatchObject({ slot: 150, start: noon, end: noon + minute, open: 104.8, close: 104.6, low: 104.6, partial: true });
  const second = extendSeries(first, '1D', tick(30000, 105.1));
  expect(second.bars[1]).toMatchObject({ close: 105.1, high: 105.1, low: 104.6 });
  const later = extendSeries(second, '1D', tick(3 * minute + 5, 105));
  expect(later.bars[2]).toMatchObject({ slot: 153, start: noon + 3 * minute, open: 105.1, partial: true });
  expect(extendSeries(later, '1D', tick(-minute * 5, 99))).toBe(later);
  const daily: Series = { partial: false, bars: [{ ...series.bars[0], start: noon - 9 * 3600000, end: noon + 4 * 3600000 }] };
  expect(extendSeries(daily, '1Y', tick(5, 106)).bars[0]).toMatchObject({ close: 106, high: 106 });
  expect(extendSeries(daily, '1Y', tick(5 * 3600000, 106))).toBe(daily);
});
