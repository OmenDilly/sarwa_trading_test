import { haptics } from '@/shared/ui';
import { useCallback } from 'react';
import { useToggleSaved, useWatchlistStore } from '@/entities/watchlist';

/**
 * The star action every favorite control calls. A light tap confirms the
 * change; a failed save buzzes as an error before the alert appears.
 */
export function useToggleFavorite() {
  const toggle = useToggleSaved();
  return useCallback((id: string) => {
    toggle(id);
    // The store records each failed write, and a success clears it.
    const { saved, failure } = useWatchlistStore.getState();
    if (failure === 'write') haptics.fail();
    else haptics.toggle(!!saved[id]);
  }, [toggle]);
}
