import { useMarketStore } from '@/entities/instrument';
import { useWatchlistStore } from '@/entities/watchlist';
import { queryClient } from '@/shared/api';
import { watchlistStorage } from '@/shared/lib';

// Haptics are native calls; tests assert which feedback each action asks for.
jest.mock('expo-haptics');
// Native keyboard events do not exist in Jest; the library ships a mock.
jest.mock('react-native-keyboard-controller', () => jest.requireActual('react-native-keyboard-controller/jest'));
// MMKV ships an in-memory instance for tests, but its entry point loads the
// Nitro native module first. Expose only that in-memory factory.
jest.mock('react-native-mmkv', () => ({
  createMMKV: jest.requireActual('react-native-mmkv/lib/createMMKV/createMockMMKV').createMockMMKV,
}));

// Unused queries would otherwise schedule a five-minute garbage-collection
// timer when a test unmounts, keeping Jest alive after the run.
queryClient.setDefaultOptions({ queries: { ...queryClient.getDefaultOptions().queries, gcTime: Infinity } });

// Global stores and the query cache outlive a render. Reset them so every test starts clean.
afterEach(async () => {
  await queryClient.cancelQueries();
  queryClient.clear();
  useMarketStore.setState(useMarketStore.getInitialState(), true);
  useWatchlistStore.setState(useWatchlistStore.getInitialState(), true);
  watchlistStorage.clearAll();
});
