import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { isDev } from './store-utils';
import type { StateCreator } from 'zustand';

export type DashboardDateRange = '7d' | '30d' | '90d' | 'ytd' | 'custom';

export interface DashboardFilters {
  dateRange: DashboardDateRange;
  customStartDate: string | null;
  customEndDate: string | null;
  competitorIds: string[];
  marketIds: string[];
  threatLevel: 'all' | 'high' | 'medium' | 'low';
}

interface DashboardFilterState extends DashboardFilters {
  setDateRange: (range: DashboardDateRange) => void;
  setCustomDateRange: (start: string | null, end: string | null) => void;
  setCompetitorIds: (ids: string[]) => void;
  toggleCompetitorId: (id: string) => void;
  setMarketIds: (ids: string[]) => void;
  setThreatLevel: (level: DashboardFilters['threatLevel']) => void;
  resetFilters: () => void;
}

const defaultFilters: DashboardFilters = {
  dateRange: '30d',
  customStartDate: null,
  customEndDate: null,
  competitorIds: [],
  marketIds: [],
  threatLevel: 'all',
};

const store: StateCreator<DashboardFilterState> = (set, get) => ({
  ...defaultFilters,
  setDateRange: (dateRange: DashboardDateRange) => set({ dateRange }, false),
  setCustomDateRange: (customStartDate: string | null, customEndDate: string | null) =>
    set({ customStartDate, customEndDate, dateRange: 'custom' }, false),
  setCompetitorIds: (competitorIds: string[]) => set({ competitorIds }, false),
  toggleCompetitorId: (id: string) => {
    const { competitorIds } = get();
    const next = competitorIds.includes(id)
      ? competitorIds.filter((c: string) => c !== id)
      : [...competitorIds, id];
    set({ competitorIds: next }, false);
  },
  setMarketIds: (marketIds: string[]) => set({ marketIds }, false),
  setThreatLevel: (threatLevel: DashboardFilters['threatLevel']) => set({ threatLevel }, false),
  resetFilters: () => set(defaultFilters, false),
});

const persistedStore = persist(store, {
  name: 'blue-ocean-dashboard-filters',
  partialize: (state) => ({
    dateRange: state.dateRange,
    customStartDate: state.customStartDate,
    customEndDate: state.customEndDate,
    competitorIds: state.competitorIds,
    marketIds: state.marketIds,
    threatLevel: state.threatLevel,
  }),
});

export const useDashboardFilterStore = isDev
  ? create<DashboardFilterState>()(devtools(persistedStore, { name: 'DashboardFilterStore' }))
  : create<DashboardFilterState>()(persistedStore);
