import { useMarketStore } from '@/entities/instrument';
import { useWatchlistStore } from '@/entities/watchlist';
import { queryClient } from '@/shared/api';

// Native keyboard events do not exist in Jest; the library ships a mock.
jest.mock('react-native-keyboard-controller', () => jest.requireActual('react-native-keyboard-controller/jest'));

// Unused queries would otherwise schedule a five-minute garbage-collection
// timer when a test unmounts, keeping Jest alive after the run.
queryClient.setDefaultOptions({ queries: { ...queryClient.getDefaultOptions().queries, gcTime: Infinity } });

// Global stores and the query cache outlive a render. Reset them so every test starts clean.
afterEach(async () => {
  await queryClient.cancelQueries();
  queryClient.clear();
  useMarketStore.setState(useMarketStore.getInitialState(), true);
  useWatchlistStore.setState(useWatchlistStore.getInitialState(), true);
});
