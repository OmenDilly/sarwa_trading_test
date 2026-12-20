import { create } from 'zustand';

type WatchlistState = {
  /** Saved instrument IDs. A record keeps lookups O(1) and selectors primitive. */
  saved: Readonly<Record<string, true>>;
  toggle: (id: string) => void;
};

/**
 * One local membership set shared by every star. Each star selects a boolean,
 * so toggling one stock re-renders only that stock's stars and the filtered list.
 * Persistence across restarts arrives with M5.
 */
export const useWatchlistStore = create<WatchlistState>()(set => ({
  saved: {},
  toggle: id => set(({ saved }) => {
    const next = { ...saved };
    if (next[id]) delete next[id];
    else next[id] = true;
    return { saved: next };
  }),
}));

export const useIsSaved = (id: string) => useWatchlistStore(state => !!state.saved[id]);
export const useSavedIds = () => useWatchlistStore(state => state.saved);
export const useToggleSaved = () => useWatchlistStore(state => state.toggle);
