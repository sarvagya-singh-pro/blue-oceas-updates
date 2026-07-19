import { mockDelay } from './mock-delay';

export interface MarketTrend {
  id: string;
  name: string;
  tam: string;
  growth: string;
  momentum: 'rising' | 'stable' | 'declining';
}

export interface MarketOverview {
  totalTam: string;
  activeMarkets: number;
  topTrend: string;
  avgGrowth: string;
}

const MOCK_TRENDS: MarketTrend[] = [
  {
    id: 'mkt-1',
    name: 'AI Infrastructure',
    tam: '$47.2B',
    growth: '+18% YoY',
    momentum: 'rising',
  },
  {
    id: 'mkt-2',
    name: 'Fintech Analytics',
    tam: '$12.8B',
    growth: '+12% YoY',
    momentum: 'rising',
  },
  {
    id: 'mkt-3',
    name: 'EU Compliance Tooling',
    tam: '$8.4B',
    growth: '+24% YoY',
    momentum: 'rising',
  },
  {
    id: 'mkt-4',
    name: 'Legacy BI Platforms',
    tam: '$22.1B',
    growth: '-3% YoY',
    momentum: 'declining',
  },
];

const MOCK_OVERVIEW: MarketOverview = {
  totalTam: '$90.5B',
  activeMarkets: 24,
  topTrend: 'AI Infrastructure',
  avgGrowth: '+14.2%',
};

export async function getMarketTrends(): Promise<MarketTrend[]> {
  await mockDelay();
  return [...MOCK_TRENDS];
}

export async function getMarketOverview(): Promise<MarketOverview> {
  await mockDelay(200);
  return { ...MOCK_OVERVIEW };
}
