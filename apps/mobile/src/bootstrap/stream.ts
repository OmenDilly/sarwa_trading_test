import { mergeQuote, type Quote, type QuoteStore } from '@/entities/quote';
import { feedOf, streamUrl, type Source } from '@/shared/config';
import { isRecord as record } from '@/shared/lib';

/**
 * Validate one stream frame against the subscription. Returns undefined for
 * anything foreign or malformed; the caller treats that as a reason to
 * resynchronize instead of trusting partial data.
 */
function decode(frame: Record<string, unknown>, ids: string[], source: Source) {
  const full = frame.type === 'snapshot';
  const context = frame.context;
  if ((!full && frame.type !== 'quotes') || !record(context) || context.source !== source
    || context.feed !== feedOf(source) || context.feedState !== 'ready'
    || !Array.isArray(frame.quotes) || !frame.quotes.length || frame.quotes.length > ids.length
    || (full && frame.quotes.length !== ids.length)) return;
  if (!record(context.market) || !['open', 'closed'].includes(String(context.market.state))) return;
  const closed = context.market.state === 'closed';
  const batch = new Map<string, Quote>();
  let epoch: string | undefined;
  for (const row of frame.quotes) {
    if (!record(row) || typeof row.instrumentId !== 'string' || !ids.includes(row.instrumentId)
      || batch.has(row.instrumentId) || !record(row.revision)) return;
    const { epoch: key, version } = row.revision;
    if (typeof key !== 'string' || !key || (epoch && epoch !== key)
      || typeof version !== 'number' || !Number.isSafeInteger(version) || version < 1) return;
    epoch = key;
    const { price, tradedAt, freshness } = row;
    if (price === null && tradedAt === null && freshness === 'unavailable') {
      batch.set(row.instrumentId, { price, tradedAt, epoch, version, closed });
    } else if (typeof price === 'string' && /^\d+(?:\.\d+)?$/.test(price)
      && Number(price) > 0 && Number.isFinite(Number(price))
      && typeof tradedAt === 'string' && Number.isFinite(Date.parse(tradedAt)) && freshness === 'current') {
      const change = typeof row.changePercent === 'string' && /^-?\d+\.\d{2}$/.test(row.changePercent)
        && typeof row.previousClose === 'string' && Number(row.previousClose) > 0
        && typeof row.previousSessionDate === 'string' ? row.changePercent : undefined;
      const amount = change && typeof row.changeAmount === 'string' && /^-?\d+\.\d{2}$/.test(row.changeAmount)
        ? row.changeAmount : undefined;
      batch.set(row.instrumentId, { price, tradedAt, epoch, version, closed, change, amount });
    } else return;
  }
  return { full, batch, epoch };
}

/** Run once when the next merged write is due; returns a cancel. */
export type Schedule = (run: () => void) => () => void;

/** Shortest time between two merged quote writes. */
export const QUOTE_INTERVAL = 250;

/**
 * Write at once after a quiet interval, otherwise when the interval since
 * the last write ends. Steady one-second trades show without delay; a burst
 * shows at most four merged writes per second.
 */
export function conflate(interval = QUOTE_INTERVAL, now = Date.now): Schedule {
  let last = -Infinity;
  return run => {
    const id = setTimeout(() => { last = now(); run(); }, Math.max(0, last + interval - now()));
    return () => clearTimeout(id);
  };
}

/**
 * Own one market socket for the given instruments and feed decoded quotes
 * into the store. Reconnects with capped exponential backoff and jitter; a
 * new snapshot is required after every reconnect. Returns a disposer that
 * closes the socket and marks the retained quotes stale, unless the caller
 * replaces the connection at once (pull to refresh) and passes `stale: false`.
 *
 * Quote frames are merged per instrument and written at most once per
 * interval: during a burst the screen renders the latest revision of each
 * instrument, not every one. Snapshots are written at once.
 */
export function connectMarket(ids: string[], store: QuoteStore,
  open = () => new WebSocket(streamUrl), source: Source = 'demo', schedule: Schedule = conflate()) {
  let active: WebSocket | undefined;
  let timer: ReturnType<typeof setTimeout>;
  let attempts = 0;
  let generation = 0;
  let pending = new Map<string, Quote>();
  let cancelFlush: (() => void) | undefined;

  function discard() {
    cancelFlush?.();
    cancelFlush = undefined;
    pending = new Map();
  }

  function release({ stale = true }: { stale?: boolean } = {}) {
    clearTimeout(timer);
    discard();
    const socket = active;
    active = undefined;
    socket?.close();
    if (stale) store.disconnect();
  }

  function connect() {
    const subscriptionId = String(++generation);
    const socket = open();
    active = socket;
    let epoch: string | undefined;
    function retry() {
      if (active !== socket) return;
      release();
      const cap = Math.min(15000, 500 * 2 ** attempts++);
      timer = setTimeout(connect, cap * (0.5 + Math.random() / 2));
    }
    timer = setTimeout(retry, 16000);
    socket.onerror = socket.onclose = retry;
    socket.onopen = () => {
      if (active === socket) socket.send(JSON.stringify({ type: 'subscribe', subscriptionId,
        source, instrumentIds: ids }));
    };
    socket.onmessage = event => {
      if (active !== socket) return;
      let frame: unknown;
      try { frame = JSON.parse(event.data); } catch { return retry(); }
      if (!record(frame) || frame.subscriptionId !== subscriptionId) return;
      if (frame.type === 'error') return release();
      const update = decode(frame, ids, source);
      if (!update) return retry();
      if (update.full && update.epoch !== epoch) {
        clearTimeout(timer);
        attempts = 0;
        epoch = update.epoch;
        discard();
        store.snapshot(update.batch);
        return;
      }
      if (!epoch || epoch !== update.epoch) return retry();
      for (const [id, quote] of update.batch) {
        const merged = mergeQuote(pending.get(id), quote);
        if (merged.resync) return retry();
        pending.set(id, merged.quote);
      }
      cancelFlush ??= schedule(() => {
        cancelFlush = undefined;
        const batch = pending;
        pending = new Map();
        if (active === socket && store.applyBatch(batch).resync) retry();
      });
    };
  }
  connect();
  return release;
}
