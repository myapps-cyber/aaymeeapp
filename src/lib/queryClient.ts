import { QueryClient } from '@tanstack/react-query';

/** The app's one data cache. Data stays instantly available while it refreshes quietly in the background: lists never flash empty. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 15_000, gcTime: 10 * 60_000, refetchOnReconnect: true, networkMode: 'offlineFirst' },
    mutations: { networkMode: 'online' },
  },
});
