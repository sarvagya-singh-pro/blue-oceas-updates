"use server";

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

import { prisma } from '@/lib/prisma';

export async function getMarketTrends(): Promise<MarketTrend[]> {
  try {
    const signals = await prisma.trendSignal.findMany({
      orderBy: { observedAt: 'desc' },
      take: 10
    });
    
    return signals.map(s => ({
      id: s.id,
      name: s.keyword,
      tam: s.searchVolume ? `${(s.searchVolume / 1000).toFixed(1)}k searches/mo` : 'TBD',
      growth: s.momentum === 'rising' ? '+High' : s.momentum === 'declining' ? '-Low' : 'Stable',
      momentum: (s.momentum as any) || 'stable'
    }));
  } catch (error) {
    console.error('Error fetching market trends:', error);
    return [];
  }
}

export async function getMarketOverview(): Promise<MarketOverview> {
  try {
    const trends = await getMarketTrends();
    
    return {
      totalTam: 'TBD', // This would normally be calculated from comprehensive market data
      activeMarkets: trends.length,
      topTrend: trends.length > 0 ? trends[0].name : 'N/A',
      avgGrowth: 'TBD'
    };
  } catch (error) {
    console.error('Error fetching market overview:', error);
    return {
      totalTam: 'N/A',
      activeMarkets: 0,
      topTrend: 'N/A',
      avgGrowth: 'N/A'
    };
  }
}
