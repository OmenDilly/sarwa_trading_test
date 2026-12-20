import { createStore } from 'zustand/vanilla';
import { initialSource, type Source } from '@/shared/config';
import { mergeQuote } from './merge';
import type { Quote } from './types';

type QuoteState = { quotes: Readonly<Record<string, Quote>> };

/**
 * Normalized quote store for one source, built on a Zustand vanilla store.
 *
 * Writes replace only the changed entries and keep every other quote object
 * identical, so a per-ID selector re-renders only the row whose price changed.
 * Bootstrap creates one store per source; dropping it isolates old data.
 */
export function createQuoteStore(source: Source = initialSource) {
  const store = createStore<QuoteState>()(() => ({ quotes: {} }));
  const read = (id: string): Quote | undefined => store.getState().quotes[id];
  const write = (changes: Record<string, Quote>) =>
    store.setState(state => ({ quotes: { ...state.quotes, ...changes } }));
  return {
    source,
    store,
    read,
    /** Notify when this one instrument's quote changes. */
    subscribe(id: string, listener: () => void) {
      return store.subscribe((state, previous) => {
        if (state.quotes[id] !== previous.quotes[id]) listener();
      });
    },
    /** A full snapshot from the current connection replaces every listed quote. */
    snapshot(batch: Map<string, Quote>) {
      write(Object.fromEntries(batch));
    },
    /** Keep the last values but mark them stale until the next snapshot. */
    disconnect() {
      const changes: Record<string, Quote> = {};
      for (const [id, quote] of Object.entries(store.getState().quotes)) {
        if (!quote.stale) changes[id] = { ...quote, stale: true };
      }
      if (Object.keys(changes).length) write(changes);
    },
    /**
     * Merge many revisions with one store write, so listeners run once per
     * batch. Stops at the first diverged revision and keeps what came before.
     */
    applyBatch(batch: Map<string, Quote>) {
      const changes: Record<string, Quote> = {};
      let resync = false;
      for (const [id, incoming] of batch) {
        const current = changes[id] ?? read(id);
        const result = mergeQuote(current, incoming);
        if (result.resync) { resync = true; break; }
        if (result.quote !== current) changes[id] = result.quote;
      }
      if (Object.keys(changes).length) write(changes);
      return { resync };
    },
    apply(id: string, incoming: Quote) {
      const current = read(id);
      const result = mergeQuote(current, incoming);
      if (result.quote !== current) write({ [id]: result.quote });
      return result;
    },
  };
}

export type QuoteStore = ReturnType<typeof createQuoteStore>;
