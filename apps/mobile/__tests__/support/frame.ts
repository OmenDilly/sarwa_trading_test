import { QUOTE_INTERVAL } from '../../src/bootstrap/stream';

/**
 * Let the quote conflation interval pass, so merged quote frames reach the
 * store. Under fake timers advance the clock instead of waiting on it.
 */
export async function quoteFlush() {
  if ('clock' in setTimeout || jest.isMockFunction(setTimeout)) {
    jest.advanceTimersByTime(QUOTE_INTERVAL);
    return;
  }
  await new Promise(resolve => setTimeout(resolve, QUOTE_INTERVAL));
}
