import type { Quote } from './types';

/**
 * Apply one revision to one slot. The caller scopes each slot to one source
 * and instrument. Only a snapshot from the current connection may start a new
 * epoch, so a foreign epoch or an older version never replaces the current
 * quote. A different value under the same version means the stream diverged
 * and the connection must resynchronize.
 */
export function mergeQuote(current: Quote | undefined, next: Quote) {
  if (!current) return { quote: next, resync: false };
  if (current.epoch !== next.epoch || next.version < current.version) {
    return { quote: current, resync: false };
  }
  if (next.version === current.version) {
    const conflict = next.price !== current.price || next.tradedAt !== current.tradedAt;
    if (!conflict && next.closed !== current.closed) return { quote: next, resync: false };
    return { quote: current, resync: conflict };
  }
  return { quote: next, resync: false };
}
