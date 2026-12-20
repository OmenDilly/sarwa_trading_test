import { create } from 'zustand';
import { watchlistStorage } from '@/shared/lib';
import { isInstrumentId, readSaved, writeSaved, type Saved, type WatchlistStorage } from './persistence';

/** Why the device copy differs from what the user expects. Cleared by the next durable change. */
export type WatchlistFailure = 'read' | 'write';

type WatchlistState = {
  /** Saved instrument IDs. A record keeps lookups O(1) and selectors primitive. */
  saved: Saved;
  failure?: WatchlistFailure;
  /** The one membership action every star calls. */
  toggle: (id: string) => void;
};

/**
 * One local membership set shared by every star. Each star selects a boolean,
 * so toggling one stock re-renders only that stock's stars and the filtered list.
 *
 * Hydration runs synchronously while the store is created, so no write can
 * precede it. An untrustworthy stored value starts an empty set, is left in
 * place and is replaced by the next change. A change is committed to state
 * only after the write succeeds: a failed write keeps the last durable set.
 * Demo and Live IDs share the set; each catalog shows only its own.
 */
export function createWatchlistStore(storage: WatchlistStorage) {
  const hydrated = readSaved(storage);
  return create<WatchlistState>()((set, get) => ({
    saved: hydrated ?? {},
    failure: hydrated ? undefined : 'read',
    toggle(id) {
      if (!isInstrumentId(id)) return;
      const next = { ...get().saved };
      if (next[id]) delete next[id];
      else next[id] = true;
      try {
        writeSaved(storage, next);
      } catch {
        set({ failure: 'write' });
        return;
      }
      set({ saved: next, failure: undefined });
    },
  }));
}

export type WatchlistStore = ReturnType<typeof createWatchlistStore>;

export const useWatchlistStore = createWatchlistStore(watchlistStorage);

export const useIsSaved = (id: string) => useWatchlistStore(state => !!state.saved[id]);
export const useSavedIds = () => useWatchlistStore(state => state.saved);
export const useToggleSaved = () => useWatchlistStore(state => state.toggle);
export const useWatchlistFailure = () => useWatchlistStore(state => state.failure);
