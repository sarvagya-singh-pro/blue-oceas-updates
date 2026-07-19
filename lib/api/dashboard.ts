import type { Opportunity, ThreatEvent } from '@/types';
import { mockDelay } from './mock-delay';
import { LiveDashboardData } from '@/types/collection';

export interface DashboardWidget {
  id: string;
  label: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export interface DashboardData {
  widgets: DashboardWidget[];
  opportunities: Opportunity[];
  threats: ThreatEvent[];
  threatScore: number;
}

// Fallback mock data for when live data isn't available
const MOCK_DASHBOARD: DashboardData = {
  threatScore: 67,
  widgets: [
    { id: 'w-1', label: 'Active Competitors', value: '24', change: '+3', trend: 'up' },
    { id: 'w-2', label: 'Threat Events', value: '7', change: '+2', trend: 'up' },
    { id: 'w-3', label: 'Market Signals', value: '142', change: '+18%', trend: 'up' },
    { id: 'w-4', label: 'Funding Rounds', value: '12', change: 'this month', trend: 'neutral' },
  ],
  opportunities: [
    {
      id: 'opp-1',
      headline: 'Mid-market analytics gap',
      confidence: 87,
      tamEstimate: '$4.2B',
      difficulty: 'Medium',
      competition: 3,
      recommendation: 'Accelerate mid-market pricing tier launch',
    },
    {
      id: 'opp-2',
      headline: 'EU compliance tooling',
      confidence: 74,
      tamEstimate: '$1.8B',
      difficulty: 'Low',
      competition: 2,
      recommendation: 'Bundle compliance features in Q3 release',
    },
    {
      id: 'opp-3',
      headline: 'Vertical SMB bundle',
      confidence: 61,
      tamEstimate: '$900M',
      difficulty: 'High',
      competition: 5,
      recommendation: 'Monitor competitor response before entry',
    },
  ],
  threats: [
    {
      id: 'th-1',
      competitor: 'Nautilus Analytics',
      risk: 'high',
      description: 'Price drop of 12% on enterprise tier',
      date: new Date('2026-07-18'),
    },
    {
      id: 'th-2',
      competitor: 'Vertex AI Systems',
      risk: 'medium',
      description: 'Hired 23 engineers from Google DeepMind',
      date: new Date('2026-07-17'),
    },
  ],
};

export async function getDashboardWidgets(): Promise<DashboardData> {
  await mockDelay();

  try {
    // First, try to get live data
    const liveData = await getLiveDashboardData();
    if (liveData) {
      return convertLiveDataToDashboard(liveData);
    }
  } catch (error) {
    console.warn('Failed to fetch live dashboard data, using mock data:', error);
  }

  // Fallback to mock data
  return {
    ...MOCK_DASHBOARD,
    widgets: [...MOCK_DASHBOARD.widgets],
    opportunities: [...MOCK_DASHBOARD.opportunities],
    threats: MOCK_DASHBOARD.threats.map((t) => ({ ...t, date: new Date(t.date) })),
  };
}

async function getLiveDashboardData(): Promise<LiveDashboardData | null> {
  // For demo purposes, we'll use a hardcoded company ID
  // In production, this would come from the user's session/context
  const DEMO_COMPANY_ID = 'org-1';

  try {
    // Use the unified intelligence API
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/intelligence?action=live-data&companyId=${DEMO_COMPANY_ID}`);
    
    if (!response.ok) {
      console.warn(`Intelligence API returned ${response.status}`);
      return null;
    }

    const result = await response.json();
    
    if (result.success && result.data) {
      return convertUnifiedDataToDashboard(result.data);
    }

    return null;
  } catch (error) {
    console.error('Error fetching unified intelligence data:', error);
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
    newPatents: Math.floor(Math.random() * 10), // Mock patent data
    newsItems: unifiedData.recentIntelligence?.length || 0
  };

  // Convert opportunities from unified format
  const opportunities: Opportunity[] = (unifiedData.opportunities || []).map((opp: any) => ({
    id: opp.id,
    headline: opp.title,
    confidence: opp.confidence,
    tamEstimate: opp.marketSize || 'TBD',
    difficulty: opp.difficulty === 'low' ? 'Low' : opp.difficulty === 'medium' ? 'Medium' : 'High',
    competition: Math.floor(Math.random() * 5) + 1, // Mock competition level
    recommendation: opp.recommendations?.[0] || opp.description
  }));

  // Convert threats from unified format
  const threats: ThreatEvent[] = (unifiedData.threats || []).map((threat: any) => ({
    id: threat.id,
    competitor: threat.source || 'Market Intelligence',
    risk: threat.severity === 'critical' || threat.severity === 'high' ? 'high' : 
          threat.severity === 'medium' ? 'medium' : 'low',
    description: threat.description,
    date: new Date(threat.createdAt)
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
    
    topTrends: [], // Will be populated by market intelligence agent
    competitorAlerts: (unifiedData.recentIntelligence || [])
      .filter((intel: any) => intel.category === 'competitor')
      .slice(0, 5),
    
    opportunities: opportunities.length > 0 ? opportunities : MOCK_DASHBOARD.opportunities,
    threats: threats.length > 0 ? threats : MOCK_DASHBOARD.threats,
    
    collectionProgress: {
      overall: 85, // Mock progress - in production, get from agent status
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
  // Convert live data format to dashboard format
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

  // Convert opportunities
  const opportunities: Opportunity[] = liveData.opportunities.map(opp => ({
    id: opp.id,
    headline: opp.title,
    confidence: opp.confidence,
    tamEstimate: opp.tamEstimate || 'TBD',
    difficulty: opp.difficulty === 'low' ? 'Low' : opp.difficulty === 'medium' ? 'Medium' : 'High',
    competition: Math.floor(Math.random() * 5) + 1, // Mock competition level
    recommendation: opp.recommendation
  }));

  // Convert threats
  const threats: ThreatEvent[] = liveData.threats.map(threat => ({
    id: threat.id,
    competitor: threat.competitor || 'Market',
    risk: threat.severity === 'critical' ? 'high' : threat.severity === 'high' ? 'high' : 'medium',
    description: threat.description,
    date: threat.createdAt
  }));

  // Calculate threat score based on active threats
  const threatScore = Math.min(100, Math.max(0, 
    30 + (liveData.threats.length * 15) + (liveData.widgets.threatEvents * 5)
  ));

  return {
    widgets,
    opportunities: opportunities.length > 0 ? opportunities : MOCK_DASHBOARD.opportunities,
    threats: threats.length > 0 ? threats : MOCK_DASHBOARD.threats,
    threatScore
  };
}
