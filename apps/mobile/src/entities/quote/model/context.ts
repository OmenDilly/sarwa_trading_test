import { createContext, useContext } from 'react';
import type { QuoteStore } from './store';

/** The store of the active source. Bootstrap replaces it when the source changes. */
export const QuoteContext = createContext<QuoteStore | null>(null);

export function useQuoteStore() {
  const store = useContext(QuoteContext);
  if (!store) throw new Error('Missing quote provider');
  return store;
}
