'use client';

import { useQuery } from '@tanstack/react-query';
import { getFundingEvent, getFundingEvents } from '@/lib/api/funding';
import { queryKeys, STALE_TIMES } from '@/lib/query/query-keys';

export function useFundingEvents() {
  return useQuery({
    queryKey: queryKeys.funding.all,
    queryFn: getFundingEvents,
    staleTime: STALE_TIMES.funding,
  });
}

export function useFundingEvent(id: string) {
  return useQuery({
    queryKey: queryKeys.funding.detail(id),
    queryFn: () => getFundingEvent(id),
    staleTime: STALE_TIMES.fundingDetail,
    enabled: Boolean(id),
  });
}
