import { feedOf, type Source } from '@/shared/config';
import { isRecord } from '@/shared/lib';

/** Server bar interval per range. A response with another interval is rejected. */
const intervals = { '1D': '1Min', '1W': '15Min', '1Y': '1Day' };
export type Period = keyof typeof intervals;
export type Bar = {
  start: number; end: number; slot: number;
  open: number; high: number; low: number; close: number; partial: boolean;
};
export type Series = { bars: Bar[]; partial: boolean };


function invalid(): never { throw new Error('Invalid history'); }

function price(value: unknown) {
  if (typeof value !== 'string' || !/^\d+(\.\d+)?$/.test(value)
    || !Number.isFinite(Number(value)) || Number(value) <= 0) invalid();
  return Number(value);
}

function time(value: unknown) {
  if (typeof value !== 'string' || !value.endsWith('Z') || !Number.isFinite(Date.parse(value))) invalid();
  return Date.parse(value);
}

/**
 * Validate a history response against the request: source, feed, instrument,
 * range, interval, session scope, adjustment and ordered OHLC bars.
 * Throws on any mismatch so a foreign or malformed series is never drawn.
 */
export function decodeSeries(body: unknown, source: Source, id: string, period: Period): Series {
  if (!isRecord(body) || !isRecord(body.context) || body.context.source !== source ||
    body.context.feed !== feedOf(source) || !isRecord(body.series)) invalid();
  const series = body.series;
  if (series.instrumentId !== id || series.range !== period || series.interval !== intervals[period]
    || series.sessionScope !== 'regular' || series.adjustment !== 'split'
    || !Array.isArray(series.bars) || series.bars.length > 390) invalid();
  const from = time(series.from);
  const to = time(series.to);
  if (to < from) invalid();
  if (!series.bars.length) {
    if (series.coverage !== 'empty' || series.asOf !== null) invalid();
    return { bars: [], partial: false };
  }
  if (series.coverage !== 'partial' && series.coverage !== 'complete') invalid();
  let lastSlot = -1;
  let previousEnd = from;
  const bars = series.bars.map((row: unknown) => {
    if (!isRecord(row)) invalid();
    const { slot, partial } = row;
    const start = time(row.start);
    const end = time(row.end);
    const open = price(row.open);
    const high = price(row.high);
    const low = price(row.low);
    const close = price(row.close);
    if (typeof slot !== 'number' || !Number.isSafeInteger(slot) || slot <= lastSlot || slot >= 390
      || typeof partial !== 'boolean' || start < previousEnd || end <= start || start >= to
      || (!partial && end > to) || high < Math.max(open, close) || low > Math.min(open, close)
      || (period !== '1Y' && end - start !== (period === '1D' ? 60000 : 900000))) invalid();
    lastSlot = slot;
    previousEnd = end;
    return { slot, start, end, open, high, low, close, partial };
  });
  const asOf = time(series.asOf);
  if (asOf > to || asOf < bars[bars.length - 1].start) invalid();
  return { bars, partial: series.coverage === 'partial' };
}

export type Tick = { at: number; price: number };
const steps: Record<Period, number> = { '1D': 60000, '1W': 900000, '1Y': 0 };

/**
 * Fold a live trade into the latest bar, or open the next bucket of the same
 * session. Daily bars only update in place because session bounds come from
 * the server. Earlier trades and anything past the last slot are ignored.
 */
export function extendSeries(series: Series, period: Period, tick: Tick): Series {
  const last = series.bars[series.bars.length - 1];
  const { at, price } = tick;
  if (!last || !(price > 0) || at < last.start) return series;
  if (at < last.end) {
    if (price === last.close && price <= last.high && price >= last.low) return series;
    const bar = { ...last, close: price, high: Math.max(last.high, price), low: Math.min(last.low, price) };
    return { ...series, bars: [...series.bars.slice(0, -1), bar] };
  }
  const step = steps[period];
  const skipped = step ? Math.floor((at - last.end) / step) : 0;
  if (!step || last.slot + 1 + skipped >= 390) return series;
  const start = last.end + skipped * step;
  return { ...series, bars: [...series.bars, { slot: last.slot + 1 + skipped, start, end: start + step,
    open: last.close, high: Math.max(last.close, price), low: Math.min(last.close, price), close: price, partial: true }] };
}

/** A loaded series tagged with its range, so a placeholder can say which range it shows. */
export type Loaded = { period: Period; series: Series };

/** Fold the latest trade into a loaded series. Returns the same object when nothing changes. */
export function foldTick(loaded: Loaded, tick: Tick | undefined): Loaded {
  if (!tick) return loaded;
  const series = extendSeries(loaded.series, loaded.period, tick);
  return series === loaded.series ? loaded : { ...loaded, series };
}
