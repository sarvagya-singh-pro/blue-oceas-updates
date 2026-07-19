'use client';

import { useQuery } from '@tanstack/react-query';
import { getDashboardWidgets } from '@/lib/api/dashboard';
import { queryKeys, STALE_TIMES } from '@/lib/query/query-keys';
import { useDashboardFilterStore } from '@/stores/use-dashboard-filter-store';

export function useDashboardWidgets() {
  const dateRange = useDashboardFilterStore((s) => s.dateRange);
  const threatLevel = useDashboardFilterStore((s) => s.threatLevel);
  const competitorIds = useDashboardFilterStore((s) => s.competitorIds);
  const marketIds = useDashboardFilterStore((s) => s.marketIds);

  const filters = { dateRange, threatLevel, competitorIds, marketIds };

  return useQuery({
    queryKey: queryKeys.dashboard.widgets(filters),
    queryFn: getDashboardWidgets,
    staleTime: STALE_TIMES.dashboard,
  });
}
