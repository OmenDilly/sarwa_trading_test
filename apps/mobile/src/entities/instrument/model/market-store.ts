import { create } from 'zustand';
import { initialSource, type Source } from '@/shared/config';
import type { Catalog, Instrument } from './types';

type MarketState = {
  /** Selected source. Changing it retires every connection of the old one. */
  source: Source;
  /** Whether the server offers Live. Demo-only servers disable the Live option. */
  live: boolean;
  catalog: Catalog;
  /** Bumped by pull to refresh: the session reads the catalog and reconnects. */
  generation: number;
  /** A user refresh is running. The list keeps its rows meanwhile. */
  refreshing: boolean;
  refresh: () => void;
  selectSource: (next: Source) => void;
  setCatalog: (catalog: Catalog) => void;
  setLiveAvailable: (live: boolean) => void;
};

/**
 * Catalog and source selection. Bootstrap writes it; screens read narrow
 * slices through the hooks below, so a catalog change never re-renders rows
 * that only depend on a price.
 */
export const useMarketStore = create<MarketState>()((set, get) => ({
  source: initialSource,
  live: initialSource === 'live',
  catalog: { status: 'loading' },
  generation: 0,
  refreshing: false,
  refresh: () => set(state => ({ generation: state.generation + 1, refreshing: true })),
  selectSource(next) {
    const { source, live } = get();
    if (next === source || (next === 'live' && !live)) return;
    set({ source: next, catalog: { status: 'loading' }, refreshing: false });
  },
  // Any settled read, ready or failed, ends a refresh.
  setCatalog: catalog => set(catalog.status === 'loading' ? { catalog } : { catalog, refreshing: false }),
  setLiveAvailable: live => set({ live }),
}));

export const useSource = () => useMarketStore(state => state.source);
export const useCatalog = () => useMarketStore(state => state.catalog);

/** The instrument with this ID in the active catalog, or undefined until it loads or if unknown. */
export function useInstrument(id: string): Instrument | undefined {
  return useMarketStore(state => state.catalog.status === 'ready'
    ? state.catalog.items.find(item => item.id === id) : undefined);
}
