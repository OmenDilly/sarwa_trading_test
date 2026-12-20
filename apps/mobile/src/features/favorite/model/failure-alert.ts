import { useEffect } from 'react';
import { Alert } from 'react-native';
import { useWatchlistStore, type WatchlistStore } from '@/entities/watchlist';

/**
 * Tells the user when the device copy of the Watchlist is not what they see.
 * A launch with unreadable storage alerts once; every failed write alerts,
 * because the star stays as it was and the user may try again.
 * The store parameter exists for tests; the app uses the global store.
 */
export function useWatchlistFailureAlert(store: WatchlistStore = useWatchlistStore) {
  useEffect(() => {
    if (store.getState().failure === 'read') {
      Alert.alert('Watchlist reset', 'Saved stocks could not be read on this device. New changes will be saved.');
    }
    // The store sets a write failure only when a write throws, so each call here is one failure.
    return store.subscribe(state => {
      if (state.failure === 'write') {
        Alert.alert('Watchlist not saved', 'This change could not be stored on the device. Try again.');
      }
    });
  }, [store]);
}
