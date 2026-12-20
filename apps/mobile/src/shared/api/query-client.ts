import { QueryClient } from '@tanstack/react-query';

/**
 * One cache for HTTP reads (history and sparklines). Quotes never go here:
 * they live in the Zustand quote store, which applies stream revisions.
 *
 * Failed reads surface a Retry action instead of retrying silently, and a
 * screen that mounts onto a failed read shows that failure until Retry.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, retryOnMount: false, refetchOnWindowFocus: false },
  },
});
