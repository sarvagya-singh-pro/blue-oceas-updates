'use client';

import { useQuery } from '@tanstack/react-query';
import { getMarketOverview, getMarketTrends } from '@/lib/api/market-intelligence';
import { queryKeys, STALE_TIMES } from '@/lib/query/query-keys';

export function useMarketTrends() {
  return useQuery({
    queryKey: queryKeys.marketIntelligence.trends,
    queryFn: getMarketTrends,
    staleTime: STALE_TIMES.marketIntelligence,
  });
}

export function useMarketOverview() {
  return useQuery({
    queryKey: queryKeys.marketIntelligence.overview,
    queryFn: getMarketOverview,
    staleTime: STALE_TIMES.static,
  });
}
