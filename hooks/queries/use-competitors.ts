'use client';

import { useQuery } from '@tanstack/react-query';
import { getCompetitors, getCompetitorById } from '@/lib/api/competitors';
import { queryKeys, STALE_TIMES } from '@/lib/query/query-keys';

export function useCompetitors() {
  return useQuery({
    queryKey: queryKeys.competitors.all,
    queryFn: getCompetitors,
    staleTime: STALE_TIMES.competitors,
  });
}

export function useCompetitor(id: string) {
  return useQuery({
    queryKey: queryKeys.competitors.detail(id),
    queryFn: () => getCompetitorById(id),
    staleTime: STALE_TIMES.competitorDetail,
    enabled: Boolean(id),
  });
}
