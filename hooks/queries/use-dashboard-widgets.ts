'use client';

import { useQuery } from '@tanstack/react-query';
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
    queryFn: async () => {
      // First, get the user's workspace to obtain the companyId
      const workspaceResponse = await fetch('/api/workspaces');
      if (!workspaceResponse.ok) {
        throw new Error('Failed to fetch workspace. Make sure you have a workspace set up.');
      }
      const workspaceResult = await workspaceResponse.json();
      
      if (!workspaceResult.success || !workspaceResult.workspace) {
        throw new Error('No workspace found. Please complete your profile setup.');
      }

      const companyId = workspaceResult.workspace.id;

      // Now fetch live dashboard data with the companyId
      const response = await fetch(`/api/dashboard/live?companyId=${encodeURIComponent(companyId)}`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(errorData.message || 'Failed to fetch dashboard data');
      }
      const result = await response.json();
      if (!result.success || !result.data) {
        throw new Error('No dashboard data available');
      }
      return result.data;
    },
    staleTime: STALE_TIMES.dashboard,
  });
}
