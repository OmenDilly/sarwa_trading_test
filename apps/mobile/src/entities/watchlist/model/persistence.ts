import { isRecord } from '@/shared/lib';

/** Storage key of the versioned record. See contracts/v1/watchlist.example.json. */
export const WATCHLIST_KEY = 'watchlist';
const VERSION = 1;
/** Instrument IDs are short lowercase slugs such as demo-atls or us-aapl. */
const ID = /^[a-z0-9][a-z0-9.-]{0,63}$/;

/** The two calls the Watchlist needs from a synchronous key-value store. */
export type WatchlistStorage = {
  getString: (key: string) => string | undefined;
  set: (key: string, value: string) => void;
};

export type Saved = Readonly<Record<string, true>>;

export const isInstrumentId = (id: unknown): id is string => typeof id === 'string' && ID.test(id);

/**
 * Reads the saved IDs. Returns an empty set when nothing was stored and
 * undefined when the value cannot be trusted: unreadable, not JSON, another
 * version or another shape. Invalid and repeated IDs inside a v1 record are dropped.
 */
export function readSaved(storage: WatchlistStorage): Saved | undefined {
  let raw: string | undefined;
  try {
    raw = storage.getString(WATCHLIST_KEY);
  } catch {
    return undefined;
  }
  if (raw === undefined) return {};
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (!isRecord(value) || value.version !== VERSION || !Array.isArray(value.ids)) return undefined;
  const saved: Record<string, true> = {};
  for (const id of value.ids) if (isInstrumentId(id)) saved[id] = true;
  return saved;
}

/** Writes the IDs in insertion order. Throws whatever the store throws. */
export function writeSaved(storage: WatchlistStorage, saved: Saved) {
  storage.set(WATCHLIST_KEY, JSON.stringify({ version: VERSION, ids: Object.keys(saved) }));
}
