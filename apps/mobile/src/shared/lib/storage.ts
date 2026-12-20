import { createMMKV } from 'react-native-mmkv';

/**
 * Device-local key-value store for the Watchlist only. MMKV reads and writes
 * synchronously, so callers hydrate before their first write without waiting.
 * In Jest the library substitutes an in-memory instance automatically.
 * Holds no credentials, quotes or other feed data.
 */
export const watchlistStorage = createMMKV({ id: 'watchlist' });
