/**
 * Live Dashboard API - Serves real-time data from collection agents
 */

import { NextRequest, NextResponse } from 'next/server';
import { collectionOrchestrator } from '@/lib/collection/orchestrator';
import { LiveDashboardData, MarketOpportunity, ThreatAlert } from '@/types/collection';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');

    if (!companyId) {
      return NextResponse.json(
        { success: false, message: 'Missing companyId parameter' },
        { status: 400 }
      );
    }

    console.log(`📊 Fetching live dashboard data for company: ${companyId}`);

    // Get live collection data
    const liveData = collectionOrchestrator.getLiveData(companyId);
    
    if (!liveData) {
      // Return fallback data if no active collection
      return NextResponse.json(
        {
          success: true,
          data: generateFallbackDashboardData(companyId),
          message: 'No active collection found, using fallback data'
        },
        { status: 200 }
      );
    }

    // Build comprehensive dashboard data
    const dashboardData = await buildLiveDashboardData(companyId, liveData);

    return NextResponse.json(
      {
        success: true,
        data: dashboardData,
        collection: {
          sessionId: liveData.sessionId,
          status: liveData.status,
          progress: liveData.progress,
          lastUpdate: liveData.lastUpdate
        }
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('Error fetching live dashboard data:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch live data' },
      { status: 500 }
    );
  }
}

async function buildLiveDashboardData(companyId: string, liveData: any): Promise<LiveDashboardData> {
  const session = collectionOrchestrator.getSession(liveData.sessionId);
  
  // Get data from specialized agents through the orchestrator
  const competitorData = getAgentData(liveData, 'competitor') || [];
  const marketTrends = getAgentData(liveData, 'market-trends') || [];
  const fundingEvents = getAgentData(liveData, 'funding-events') || [];
  const newsItems = getAgentData(liveData, 'news') || [];
  const patentData = getAgentData(liveData, 'patent-tech') || [];
  const regulatoryUpdates = getAgentData(liveData, 'regulatory') || [];

  // Calculate KPI widgets from live data
  const widgets = {
    activeCompetitors: Array.isArray(competitorData) ? competitorData.length : 3,
    threatEvents: calculateThreatEvents(competitorData, newsItems),
    marketSignals: Array.isArray(marketTrends) ? marketTrends.length : 5,
    fundingRounds: Array.isArray(fundingEvents) ? fundingEvents.length : 2,
    newPatents: Array.isArray(patentData) ? patentData.length : 4,
    newsItems: Array.isArray(newsItems) ? newsItems.length : 8
  };

  // Generate recent activities from all data sources
  const recentActivities = generateRecentActivities(
    competitorData,
    newsItems,
    fundingEvents,
    patentData
  );

  // Generate opportunities and threats from collected data
  const opportunities = generateOpportunities(marketTrends, fundingEvents, patentData);
  const threats = generateThreats(competitorData, newsItems, regulatoryUpdates);

  return {
    companyId,
    sessionId: liveData.sessionId,
    lastUpdate: new Date(),
    status: liveData.status,
    
    widgets,
    recentActivities: recentActivities.slice(0, 10), // Latest 10 activities
    topTrends: Array.isArray(marketTrends) ? marketTrends.slice(0, 5) : [],
    competitorAlerts: generateCompetitorAlerts(competitorData),
    opportunities: opportunities.slice(0, 5), // Top 5 opportunities
    threats: threats.slice(0, 5), // Top 5 threats
    
    collectionProgress: liveData.progress || {
      overall: 0,
      agents: {},
      dataPoints: 0
    }
  };
}

function getAgentData(liveData: any, agentType: string): any[] {
  return liveData.data?.[agentType] || [];
}

function calculateThreatEvents(competitorData: any[], newsItems: any[]): number {
  let threatCount = 0;
  
  // Count high-impact competitor activities
  if (Array.isArray(competitorData)) {
    threatCount += competitorData.filter(item => 
      item.impact === 'high' || item.type === 'price_change' || item.type === 'funding'
    ).length;
  }
  
  // Count negative news items
  if (Array.isArray(newsItems)) {
    threatCount += newsItems.filter(item => 
      item.sentiment === 'negative' && item.relevanceScore > 70
    ).length;
  }
  
  return threatCount;
}

function generateRecentActivities(
  competitorData: any[],
  newsItems: any[],
  fundingEvents: any[],
  patentData: any[]
): any[] {
  const activities: any[] = [];

  // Add competitor activities
  if (Array.isArray(competitorData)) {
    activities.push(...competitorData.map(item => ({
      ...item,
      category: 'competitor',
      timestamp: item.date || new Date()
    })));
  }

  // Add news items
  if (Array.isArray(newsItems)) {
    activities.push(...newsItems.map(item => ({
      ...item,
      category: 'news',
      timestamp: item.publishedAt || new Date()
    })));
  }

  // Add funding events
  if (Array.isArray(fundingEvents)) {
    activities.push(...fundingEvents.map(item => ({
      ...item,
      category: 'funding',
      timestamp: item.date || new Date()
    })));
  }

  // Sort by timestamp (most recent first)
  return activities.sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

function generateOpportunities(
  marketTrends: any[],
  fundingEvents: any[],
  patentData: any[]
): MarketOpportunity[] {
  const opportunities: MarketOpportunity[] = [];

  // Opportunities from market trends
  if (Array.isArray(marketTrends)) {
    for (const trend of marketTrends.slice(0, 3)) {
      if (trend.direction === 'up' && trend.trendStrength > 70) {
        opportunities.push({
          id: `trend-opp-${trend.id}`,
          title: `Rising trend in ${trend.keyword}`,
          description: `Strong upward trend detected with ${trend.trendStrength}% strength`,
          confidence: Math.min(95, trend.trendStrength + 10),
          difficulty: trend.trendStrength > 85 ? 'high' : 'medium',
          timeframe: 'short',
          source: 'trends',
          recommendation: `Consider expanding ${trend.keyword} capabilities to capture market demand`,
          createdAt: new Date()
        });
      }
    }
  }

  // Opportunities from funding patterns
  if (Array.isArray(fundingEvents)) {
    const recentFunding = fundingEvents.filter(event => 
      event.date > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
    );
    
    if (recentFunding.length >= 3) {
      opportunities.push({
        id: `funding-opp-${Date.now()}`,
        title: 'Active funding environment',
        description: `${recentFunding.length} funding events in the last 30 days indicate strong investor interest`,
        confidence: 75,
        difficulty: 'medium',
        timeframe: 'immediate',
        source: 'funding',
        recommendation: 'Consider accelerating fundraising plans given active market conditions',
        createdAt: new Date()
      });
    }
  }

  // Opportunities from patent gaps
  if (Array.isArray(patentData)) {
    const emergingTechs = patentData.filter(patent => 
      patent.technologyAreas?.some((area: string) => 
        ['quantum', 'edge ai', 'neuromorphic'].some(term => 
          area.toLowerCase().includes(term)
        )
      )
    );

    if (emergingTechs.length < 3) {
      opportunities.push({
        id: `patent-opp-${Date.now()}`,
        title: 'Low competition in emerging technologies',
        description: 'Limited patent activity in quantum/edge AI suggests early-stage opportunity',
        confidence: 80,
        difficulty: 'high',
        timeframe: 'long',
        source: 'patent',
        recommendation: 'Investigate R&D investment in emerging technology areas',
        createdAt: new Date()
      });
    }
  }

  return opportunities.sort((a, b) => b.confidence - a.confidence);
}

function generateThreats(
  competitorData: any[],
  newsItems: any[],
  regulatoryUpdates: any[]
): ThreatAlert[] {
  const threats: ThreatAlert[] = [];

  // Threats from competitor activities
  if (Array.isArray(competitorData)) {
    for (const activity of competitorData.slice(0, 3)) {
      if (activity.impact === 'high') {
        threats.push({
          id: `competitor-threat-${activity.id}`,
          type: 'competitive',
          severity: activity.type === 'price_change' ? 'high' : 'medium',
          title: `Competitor activity: ${activity.title}`,
          description: activity.description,
          source: activity.source || 'Competitor Intelligence',
          competitor: activity.competitor,
          recommendedAction: generateRecommendedAction(activity.type),
          createdAt: new Date()
        });
      }
    }
  }

  // Threats from negative news
  if (Array.isArray(newsItems)) {
    const negativeNews = newsItems.filter(item => 
      item.sentiment === 'negative' && item.relevanceScore > 75
    );
    
    for (const news of negativeNews.slice(0, 2)) {
      threats.push({
        id: `news-threat-${news.id}`,
        type: 'market',
        severity: 'medium',
        title: `Market concern: ${news.title}`,
        description: news.summary,
        source: news.source,
        recommendedAction: 'Monitor market sentiment and prepare response strategy',
        createdAt: new Date()
      });
    }
  }

  // Threats from regulatory changes
  if (Array.isArray(regulatoryUpdates)) {
    const highPriority = regulatoryUpdates.filter(update => 
      update.complianceRequired && update.relevanceScore > 80
    );
    
    for (const update of highPriority.slice(0, 2)) {
      threats.push({
        id: `regulatory-threat-${update.id}`,
        type: 'regulatory',
        severity: 'high',
        title: `Regulatory change: ${update.title}`,
        description: update.summary,
        source: update.agency,
        recommendedAction: 'Review compliance requirements and update policies',
        createdAt: new Date(),
        expiresAt: update.effectiveDate
      });
    }
  }

  return threats.sort((a, b) => {
    const severityOrder = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1 };
    return severityOrder[b.severity] - severityOrder[a.severity];
  });
}

function generateCompetitorAlerts(competitorData: any[]): any[] {
  if (!Array.isArray(competitorData)) return [];
  
  return competitorData
    .filter(activity => activity.impact === 'high' || activity.confidence > 85)
    .slice(0, 5);
}

function generateRecommendedAction(activityType: string): string {
  const actions = {
    'price_change': 'Review pricing strategy and competitive positioning',
    'product_launch': 'Analyze new product features and market positioning',
    'funding': 'Monitor competitor expansion plans and market strategy',
    'hiring': 'Assess talent acquisition needs in similar roles',
    'news': 'Evaluate market impact and prepare communication strategy',
    'patent': 'Review IP strategy and potential freedom to operate issues'
  };
  
  return actions[activityType as keyof typeof actions] || 'Monitor situation and assess strategic implications';
}

function generateFallbackDashboardData(companyId: string): LiveDashboardData {
  return {
    companyId,
    sessionId: 'fallback-session',
    lastUpdate: new Date(),
    status: 'initializing',
    
    widgets: {
      activeCompetitors: 0,
      threatEvents: 0,
      marketSignals: 0,
      fundingRounds: 0,
      newPatents: 0,
      newsItems: 0
    },
    
    recentActivities: [],
    topTrends: [],
    competitorAlerts: [],
    opportunities: [
      {
        id: 'setup-opp-1',
        title: 'Data collection initializing',
        description: 'Automated agents are starting to gather intelligence data',
        confidence: 100,
        difficulty: 'low',
        timeframe: 'immediate',
        source: 'system',
        recommendation: 'Wait for initial data collection to complete',
        createdAt: new Date()
      }
    ],
    threats: [],
    
    collectionProgress: {
      overall: 0,
      agents: {},
      dataPoints: 0
    }
  };
}