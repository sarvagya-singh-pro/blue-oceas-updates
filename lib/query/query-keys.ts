export const STALE_TIMES = {
  dashboard: 60 * 1000,
  competitors: 5 * 60 * 1000,
  competitorDetail: 5 * 60 * 1000,
  watchlists: 2 * 60 * 1000,
  marketIntelligence: 5 * 60 * 1000,
  funding: 5 * 60 * 1000,
  fundingDetail: 5 * 60 * 1000,
  notifications: 30 * 1000,
  pipelineHealth: 60 * 1000,
  pipelineHistory: 2 * 60 * 1000,
  static: Infinity,
} as const;

export const queryKeys = {
  competitors: {
    all: ['competitors'] as const,
    detail: (id: string) => ['competitors', id] as const,
  },
  watchlists: {
    all: ['watchlists'] as const,
  },
  marketIntelligence: {
    trends: ['market-intelligence', 'trends'] as const,
    overview: ['market-intelligence', 'overview'] as const,
  },
  funding: {
    all: ['funding'] as const,
    detail: (id: string) => ['funding', id] as const,
  },
  notifications: {
    all: ['notifications'] as const,
  },
  dashboard: {
    widgets: (filters?: Record<string, unknown>) =>
      ['dashboard', 'widgets', filters ?? {}] as const,
  },
  pipeline: {
    health: ['pipeline', 'health'] as const,
    history: (source?: string) => ['pipeline', 'history', source ?? 'all'] as const,
    sources: ['pipeline', 'sources'] as const,
  },
} as const;
