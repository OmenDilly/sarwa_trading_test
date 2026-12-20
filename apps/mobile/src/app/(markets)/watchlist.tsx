import { Redirect } from 'expo-router';

/** Keeps the old /watchlist link working after both filters moved into one screen. */
export default function WatchlistRoute() {
  return <Redirect href={{ pathname: '/', params: { filter: 'watchlist' } }} />;
}
