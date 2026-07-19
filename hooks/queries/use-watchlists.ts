'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addToWatchlist,
  getWatchlists,
  removeFromWatchlist,
  type Watchlist,
} from '@/lib/api/watchlists';
import { queryKeys, STALE_TIMES } from '@/lib/query/query-keys';

export function useWatchlists() {
  return useQuery({
    queryKey: queryKeys.watchlists.all,
    queryFn: getWatchlists,
    staleTime: STALE_TIMES.watchlists,
  });
}

function optimisticUpdateWatchlists(
  queryClient: ReturnType<typeof useQueryClient>,
  updater: (lists: Watchlist[]) => Watchlist[]
) {
  queryClient.setQueryData<Watchlist[]>(queryKeys.watchlists.all, (old) =>
    old ? updater(old) : old
  );
}

export function useAddToWatchlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      watchlistId,
      competitorId,
    }: {
      watchlistId: string;
      competitorId: string;
    }) => addToWatchlist(watchlistId, competitorId),
    onMutate: async ({ watchlistId, competitorId }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.watchlists.all });
      const previous = queryClient.getQueryData<Watchlist[]>(queryKeys.watchlists.all);

      optimisticUpdateWatchlists(queryClient, (lists) =>
        lists.map((list) =>
          list.id === watchlistId && !list.competitorIds.includes(competitorId)
            ? {
                ...list,
                competitorIds: [...list.competitorIds, competitorId],
                count: list.count + 1,
                change: '+1 today',
              }
            : list
        )
      );

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.watchlists.all, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.watchlists.all });
    },
  });
}

export function useRemoveFromWatchlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      watchlistId,
      competitorId,
    }: {
      watchlistId: string;
      competitorId: string;
    }) => removeFromWatchlist(watchlistId, competitorId),
    onMutate: async ({ watchlistId, competitorId }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.watchlists.all });
      const previous = queryClient.getQueryData<Watchlist[]>(queryKeys.watchlists.all);

      optimisticUpdateWatchlists(queryClient, (lists) =>
        lists.map((list) =>
          list.id === watchlistId
            ? {
                ...list,
                competitorIds: list.competitorIds.filter((id) => id !== competitorId),
                count: Math.max(0, list.count - 1),
                change: '-1 today',
              }
            : list
        )
      );

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.watchlists.all, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.watchlists.all });
    },
  });
}
