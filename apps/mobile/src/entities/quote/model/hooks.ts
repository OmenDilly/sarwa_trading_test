import { useStore } from 'zustand';
import { useQuoteStore } from './context';
import type { Quote } from './types';

/** Subscribe to one instrument. Other instruments' ticks do not re-render the caller. */
export function useQuote(id: string) {
  const { store } = useQuoteStore();
  return useStore(store, state => state.quotes[id]);
}

/**
 * Subscribe to a value derived from one quote. `select` must return a
 * primitive or a stable reference, otherwise every write re-renders.
 */
export function useQuoteValue<T>(id: string, select: (quote: Quote | undefined) => T) {
  const { store } = useQuoteStore();
  return useStore(store, state => select(state.quotes[id]));
}
