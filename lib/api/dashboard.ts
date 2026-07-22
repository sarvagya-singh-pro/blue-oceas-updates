
import { LiveDashboardData } from '@/types/collection';
import type { MarketOpportunity, ThreatAlert } from '@/types';

export interface DashboardWidget {
  id: string;
  label: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export interface DashboardData {
  widgets: DashboardWidget[];
  opportunities: LiveDashboardData['opportunities'];
  threats: LiveDashboardData['threats'];
  threatScore: number;
}



export async function getDashboardWidgets(): Promise<DashboardData> {
  const liveData = await getLiveDashboardData();
  if (liveData) {
    return convertLiveDataToDashboard(liveData);
  }
  
  throw new Error('No live data available for dashboard');
}

async function getLiveDashboardData(): Promise<LiveDashboardData | null> {
  try {
    const session = (await import('@/lib/agents/orchestrator')).unifiedOrchestrator.getActiveSession();
    if (!session) {
      console.warn('No active intelligence session found');
      return null;
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'}/api/dashboard/live?companyId=${session.context.id}`);
    
    if (!response.ok) {
      console.warn(`Dashboard API returned ${response.status}`);
      return null;
    }

    const result = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }

    return null;
  } catch (error) {
    console.error('Error fetching live dashboard data:', error);
    return null;
  }
}

function convertUnifiedDataToDashboard(unifiedData: any): LiveDashboardData {
  // Convert unified agent data to dashboard format
  const widgets = {
    activeCompetitors: unifiedData.widgets?.activeAgents || 0,
    threatEvents: unifiedData.widgets?.threatsDetected || 0,
    marketSignals: unifiedData.widgets?.dataPointsCollected || 0,
    fundingRounds: unifiedData.widgets?.opportunitiesFound || 0,
    newPatents: unifiedData.widgets?.newPatents || 0,
    newsItems: unifiedData.recentIntelligence?.length || 0
  };

  // Convert opportunities from agent format to dashboard format
  const opportunities = (unifiedData.opportunities || []).map((opp: any) => ({
    id: opp.id,
    title: opp.title || 'Untitled Opportunity',
    confidence: typeof opp.confidence === 'number' ? opp.confidence : 0,
    marketSize: opp.marketSize || 'TBD',
    difficulty: opp.difficulty || 'medium',
    recommendation: opp.recommendations?.[0] || opp.description || '',
    createdAt: new Date()
  }));

  const threats = (unifiedData.threats || []).map((threat: any) => ({
    id: threat.id,
    type: 'competitive',
    severity: threat.severity || 'medium',
    title: threat.title || threat.description || 'Unknown Threat',
    description: threat.description || '',
    source: threat.source || 'Market Intelligence',
    competitor: threat.competitor,
    recommendedAction: threat.recommendedAction || 'Monitor situation',
    createdAt: new Date(threat.createdAt)
  }));

  // Calculate threat score based on active threats and agent data
  const threatScore = Math.min(100, Math.max(0, 
    30 + 
    (unifiedData.threats?.length || 0) * 15 + 
    (unifiedData.widgets?.threatsDetected || 0) * 10
  ));

  return {
    companyId: unifiedData.companyId,
    sessionId: 'unified-session',
    lastUpdate: new Date(unifiedData.lastUpdate),
    status: unifiedData.status,
    
    widgets,
    
    recentActivities: (unifiedData.recentIntelligence || []).slice(0, 10).map((intel: any) => ({
      id: intel.id,
      type: intel.category,
      title: intel.title,
      description: intel.summary,
      source: intel.source,
      timestamp: new Date(intel.timestamp),
      relevanceScore: intel.relevanceScore
    })),
    
    topThrends: [], // Will be populated by market intelligence agent
    competitorAlerts: (unifiedData.recentIntelligence || [])
      .filter((intel: any) => intel.category === 'competitor')
      .slice(0, 5),
    
    opportunities: opportunities,
    threats: threats,
    
    collectionProgress: {
      overall: unifiedData.collectionProgress?.overall || 0,
      agents: (unifiedData.agentStatus || []).reduce((acc: any, agent: any) => {
        acc[agent.category] = {
          status: agent.status,
          progress: agent.healthScore * 100,
          dataPoints: agent.dataPointsCollected,
          lastUpdate: new Date(agent.lastCollection)
        };
        return acc;
      }, {}),
      dataPoints: unifiedData.widgets?.dataPointsCollected || 0
    }
  };
}

function convertLiveDataToDashboard(liveData: LiveDashboardData): DashboardData {
  const widgets: DashboardWidget[] = [
    {
      id: 'w-1',
      label: 'Active Competitors',
      value: liveData.widgets.activeCompetitors.toString(),
      change: liveData.widgets.activeCompetitors > 0 ? `+${liveData.widgets.activeCompetitors}` : '0',
      trend: liveData.widgets.activeCompetitors > 0 ? 'up' : 'neutral'
    },
    {
      id: 'w-2',
      label: 'Threat Events',
      value: liveData.widgets.threatEvents.toString(),
      change: liveData.widgets.threatEvents > 0 ? `+${liveData.widgets.threatEvents}` : '0',
      trend: liveData.widgets.threatEvents > 5 ? 'up' : 'neutral'
    },
    {
      id: 'w-3',
      label: 'Market Signals',
      value: liveData.widgets.marketSignals.toString(),
      change: liveData.widgets.marketSignals > 10 ? '+18%' : 'collecting...',
      trend: liveData.widgets.marketSignals > 10 ? 'up' : 'neutral'
    },
    {
      id: 'w-4',
      label: 'Funding Rounds',
      value: liveData.widgets.fundingRounds.toString(),
      change: liveData.widgets.fundingRounds > 0 ? 'this month' : 'tracking...',
      trend: 'neutral'
    }
  ];

  const opportunities: MarketOpportunity[] = liveData.opportunities;
  const threats: ThreatAlert[] = liveData.threats;

  const threatScore = Math.min(100, Math.max(0, 
    30 + (liveData.threats.length * 15) + (liveData.widgets.threatEvents * 5)
  ));

  return {
    widgets,
    opportunities,
    threats,
    threatScore
  };
}
