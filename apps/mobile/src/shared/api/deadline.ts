/**
 * Run a cancellable read that also fails after `ms`. Aborting the outer
 * signal (TanStack Query cancellation) aborts the inner request and drops the
 * timer at once, even if the request ignores the abort.
 */
export async function withDeadline<T>(signal: AbortSignal, ms: number, read: (signal: AbortSignal) => Promise<T>) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  const cancel = () => {
    clearTimeout(timer);
    controller.abort();
  };
  if (signal.aborted) cancel();
  signal.addEventListener('abort', cancel, { once: true });
  try {
    return await read(controller.signal);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
}
