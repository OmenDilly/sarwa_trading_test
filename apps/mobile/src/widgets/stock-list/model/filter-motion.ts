import { Easing, FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

/** Rows that stay in both lists glide to their new position. */
export const rowLayout = LinearTransition.duration(320).easing(Easing.inOut(Easing.cubic));
/** Rows leaving the list fade out in place while the rest closes the gap. */
export const rowExiting = FadeOut.duration(170);
/** Rows joining the list fade in once the leaving rows are gone. */
export const rowEntering = FadeIn.duration(240).delay(150);
/** The empty Watchlist placeholder leaves as the first rows arrive. */
export const emptyExiting = FadeOut.duration(160);
/** Rows filling an empty list: nothing leaves first, so they fade in at once. */
export const rowEnteringNow = FadeIn.duration(200);

/**
 * Entering animation for rows that join a list which showed `previousCount` rows.
 * Profiling the switch from an empty Watchlist to All Stocks showed the 150 ms
 * delay as a blank screen after the placeholder left.
 */
export function enteringAfter(previousCount: number) {
  return previousCount === 0 ? rowEnteringNow : rowEntering;
}

/** Scroll distance after which moving rows would visibly jump when the list shrinks. */
const SCROLLED = 8;

/**
 * Decide which saved rows must re-enter instead of gliding when the list
 * switches from All Stocks to Watchlist.
 *
 * A saved row that is on screen glides to the top. A saved row that is off
 * screen would fly in from below the fold, so it gets a new key: React
 * remounts it and it fades in. When the list is scrolled, shrinking it moves
 * the content under every row, so all saved rows fade in instead.
 *
 * Returns the next key generations; unchanged rows keep their generation.
 */
export function remountOffscreen(generations: Readonly<Record<string, number>>, saved: Iterable<string>,
  visible: ReadonlySet<string>, offset: number) {
  const next = { ...generations };
  for (const id of saved) {
    if (offset > SCROLLED || !visible.has(id)) next[id] = (next[id] ?? 0) + 1;
  }
  return next;
}

/** React key of a row: the ID, plus a generation once the row had to remount. */
export function rowKey(id: string, generations: Readonly<Record<string, number>>) {
  return generations[id] ? id + '#' + generations[id] : id;
}
