import { useEffect } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { readCatalog, useMarketStore } from '@/entities/instrument';
import type { QuoteStore } from '@/entities/quote';
import type { Source } from '@/shared/config';
import { connectMarket } from './stream';

/** A catalog read that takes longer than this shows an error instead of loading forever. */
const CATALOG_DEADLINE = 8000;
/** Abort reason of a session replaced by pull to refresh. */
const REFRESH = 'refresh';

/**
 * Lifecycle of the active source while the app is in the foreground:
 * read the catalog, then keep one socket for its instruments.
 *
 * Going to the background aborts the read and closes the socket; returning
 * starts over with a fresh snapshot. A source change re-runs the effect with
 * a new quote store, so nothing of the old source can reach the new one.
 */
export function useMarketSession(source: Source, quotes: QuoteStore) {
  // Pull to refresh re-runs the session: a new read, then a new socket with a fresh snapshot.
  const generation = useMarketStore(state => state.generation);
  useEffect(() => {
    const { setCatalog, setLiveAvailable } = useMarketStore.getState();
    let current: AbortController | undefined;
    function update(state: AppStateStatus) {
      if (state === 'background') {
        current?.abort();
        current = undefined;
      }
      if (state !== 'active' || current) return;
      current = new AbortController();
      const { signal } = current;
      // A refresh keeps the rows on screen; only a first read shows loading.
      if (useMarketStore.getState().catalog.status !== 'ready') setCatalog({ status: 'loading' });
      const deadline = setTimeout(() => {
        if (signal.aborted) return;
        current?.abort();
        setCatalog({ status: 'error' });
      }, CATALOG_DEADLINE);
      signal.addEventListener('abort', () => clearTimeout(deadline), { once: true });
      readCatalog(signal, source).then(
        ({ items, live }) => {
          if (signal.aborted) return;
          setLiveAvailable(live);
          setCatalog({ status: 'ready', items });
          if (!items.length) return;
          const stop = connectMarket(items.map(item => item.id), quotes, undefined, source);
          // A refresh opens the next socket at once, so prices stay as they are until its snapshot.
          signal.addEventListener('abort', () => stop({ stale: signal.reason !== REFRESH }), { once: true });
        },
        () => { if (!signal.aborted) setCatalog({ status: 'error' }); },
      ).finally(() => clearTimeout(deadline));
    }
    const listener = AppState.addEventListener('change', update);
    update(AppState.currentState === 'background' ? 'background' : 'active');
    return () => {
      listener.remove();
      // refresh() sets the flag before this effect re-runs for the new generation.
      current?.abort(useMarketStore.getState().refreshing ? REFRESH : undefined);
    };
  }, [quotes, source, generation]);
}
