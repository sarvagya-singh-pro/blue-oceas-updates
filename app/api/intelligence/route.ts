/**
 * Unified Intelligence API - Single endpoint for all agent operations
 * Replaces multiple duplicate APIs with a clean, action-based interface
 */

import { NextRequest, NextResponse } from 'next/server';
import { unifiedOrchestrator } from '@/lib/agents/unified-agent-system';
import { CompanyContext, MonitoringConfig } from '@/lib/agents/unified-agent-system';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'start-collection':
        return await handleStartCollection(params);
      
      case 'stop-collection':
        return await handleStopCollection(params);
      
      case 'get-status':
        return await handleGetStatus(params);
      
      case 'get-live-data':
        return await handleGetLiveData(params);
      
      default:
        return NextResponse.json(
          { success: false, message: `Unknown action: ${action}` },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('Intelligence API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: error.message || 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const companyId = searchParams.get('companyId');

  try {
    switch (action) {
      case 'status':
        if (!companyId) {
          return NextResponse.json(
            { success: false, message: 'companyId required for status' },
            { status: 400 }
          );
        }
        return await handleGetStatus({ companyId });

      case 'live-data':
        if (!companyId) {
          return NextResponse.json(
            { success: false, message: 'companyId required for live data' },
            { status: 400 }
          );
        }
        return await handleGetLiveData({ companyId });

      case 'health':
        return NextResponse.json({
          success: true,
          status: 'healthy',
          timestamp: new Date(),
          version: '2.0.0'
        });

      default:
        return NextResponse.json(
          { success: false, message: 'Invalid action parameter' },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('Intelligence API GET error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// ===========================
// Action Handlers
// ===========================

async function handleStartCollection(params: any): Promise<NextResponse> {
  const { companyProfile, monitoringSettings } = params;

  // Validate required parameters
  if (!companyProfile?.id || !companyProfile?.name || !monitoringSettings) {
    return NextResponse.json(
      { success: false, message: 'Missing required parameters: companyProfile.id, companyProfile.name, monitoringSettings' },
      { status: 400 }
    );
  }

  // Validate company profile structure
  const requiredFields = ['industry', 'competitors'];
  for (const field of requiredFields) {
    if (!companyProfile[field]) {
      return NextResponse.json(
        { success: false, message: `Missing required field: companyProfile.${field}` },
        { status: 400 }
      );
    }
  }

  // Validate monitoring settings
  if (!Array.isArray(monitoringSettings.categories) || monitoringSettings.categories.length === 0) {
    return NextResponse.json(
      { success: false, message: 'At least one monitoring category is required' },
      { status: 400 }
    );
  }

  try {
    // Build unified company context
    const context: CompanyContext = {
      id: companyProfile.id,
      name: companyProfile.name,
      industry: companyProfile.industry,
      competitors: companyProfile.competitors || [],
      keywords: [
        ...(companyProfile.keywords || []),
        ...(companyProfile.keyProducts || []),
        companyProfile.industry
      ].filter(Boolean),
      technologies: companyProfile.technologies || [],
      stage: companyProfile.stage || 'unknown',
      monitoringSettings: {
        frequency: monitoringSettings.frequency || 'daily',
        categories: monitoringSettings.categories,
        alertThresholds: monitoringSettings.alertThresholds || {},
        dataSources: await getConfiguredDataSources(),
        autoScaling: monitoringSettings.autoScaling !== false,
        adaptiveCollection: monitoringSettings.adaptiveCollection !== false
      }
    };

    // Start collection
    const sessionId = await unifiedOrchestrator.startCollection(context);

    console.log(`✅ Intelligence collection started: ${sessionId}`);
    console.log(`📊 Company: ${context.name} (${context.industry})`);
    console.log(`🎯 Categories: ${context.monitoringSettings.categories.join(', ')}`);
    console.log(`⚙️ Data sources: ${context.monitoringSettings.dataSources.length}`);

    return NextResponse.json({
      success: true,
      message: 'Intelligence collection started successfully',
      sessionId,
      context: {
        companyName: context.name,
        industry: context.industry,
        categoriesEnabled: context.monitoringSettings.categories,
        dataSourcesConfigured: context.monitoringSettings.dataSources.length,
        frequency: context.monitoringSettings.frequency
      },
      estimatedDataTime: calculateEstimatedTime(context),
      nextSteps: [
        'Autonomous agents are initializing data sources',
        'Real-time collection will begin within 30 seconds',
        'Live updates will stream to your dashboard',
        'Alerts will be generated based on your thresholds'
      ]
    }, { status: 201 });

  } catch (error: any) {
    console.error('Failed to start collection:', error);
    return NextResponse.json(
      { success: false, message: `Failed to start collection: ${error.message}` },
      { status: 500 }
    );
  }
}

async function handleStopCollection(params: any): Promise<NextResponse> {
  const { sessionId } = params;

  if (!sessionId) {
    return NextResponse.json(
      { success: false, message: 'sessionId is required' },
      { status: 400 }
    );
  }

  try {
    await unifiedOrchestrator.stopCollection(sessionId);

    return NextResponse.json({
      success: true,
      message: 'Collection stopped successfully',
      sessionId,
      stoppedAt: new Date()
    });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: `Failed to stop collection: ${error.message}` },
      { status: 500 }
    );
  }
}

async function handleGetStatus(params: any): Promise<NextResponse> {
  const { companyId, sessionId } = params;

  try {
    let session;
    
    if (sessionId) {
      session = unifiedOrchestrator.getSession(sessionId);
    } else if (companyId) {
      // Find active session for company
      // In production, this would query the database
      session = null; // Placeholder
    }

    if (!session) {
      return NextResponse.json({
        success: true,
        status: 'no-active-collection',
        message: 'No active collection found',
        hasData: false
      });
    }

    return NextResponse.json({
      success: true,
      status: session.status,
      sessionId: session.id,
      startedAt: session.startedAt,
      completedAt: session.completedAt,
      lastUpdate: session.lastUpdate,
      agentCategories: session.agents,
      dataCollected: session.dataCollected,
      context: {
        companyName: session.context.name,
        industry: session.context.industry
      }
    });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: `Failed to get status: ${error.message}` },
      { status: 500 }
    );
  }
}

async function handleGetLiveData(params: any): Promise<NextResponse> {
  const { companyId, categories, limit = 100 } = params;

  if (!companyId) {
    return NextResponse.json(
      { success: false, message: 'companyId is required' },
      { status: 400 }
    );
  }

  try {
    // In production, this would query the real-time data store
    // For now, return structured mock data that matches the new format
    
    const liveData = {
      companyId,
      lastUpdate: new Date(),
      status: 'active',
      
      // KPI widgets based on real agent data
      widgets: {
        activeAgents: 4,
        dataPointsCollected: 156,
        threatsDetected: 3,
        opportunitiesFound: 7,
        sourcesCovered: 12,
        lastCollectionTime: '2 minutes ago'
      },
      
      // Recent intelligence from agents
      recentIntelligence: generateMockIntelligence(categories, limit),
      
      // Active threats with real-time scoring
      threats: generateMockThreats(),
      
      // Market opportunities with confidence scores
      opportunities: generateMockOpportunities(),
      
      // Agent health and performance
      agentStatus: generateMockAgentStatus(categories || ['competitor', 'market', 'funding', 'news']),
      
      // Data source health
      dataSourceHealth: generateMockSourceHealth()
    };

    return NextResponse.json({
      success: true,
      data: liveData,
      meta: {
        totalDataPoints: liveData.recentIntelligence.length,
        dataSourcesCovered: liveData.dataSourceHealth.length,
        confidenceScore: calculateOverallConfidence(liveData),
        lastUpdate: new Date()
      }
    });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: `Failed to get live data: ${error.message}` },
      { status: 500 }
    );
  }
}

// ===========================
// Helper Functions
// ===========================

async function getConfiguredDataSources() {
  // Return available data sources based on environment variables
  const sources = [
    {
      name: 'news-api',
      type: 'api',
      endpoint: 'https://newsapi.org/v2/everything',
      apiKey: process.env.NEWS_API_KEY,
      rateLimit: 100,
      enabled: !!process.env.NEWS_API_KEY
    },
    {
      name: 'google-trends',
      type: 'api',
      endpoint: 'https://serpapi.com/search.json',
      apiKey: process.env.SERPAPI_KEY,
      rateLimit: 100,
      enabled: !!process.env.SERPAPI_KEY
    },
    {
      name: 'crunchbase',
      type: 'api',
      endpoint: 'https://api.crunchbase.com/v3.1',
      apiKey: process.env.CRUNCHBASE_API_KEY,
      rateLimit: 50,
      enabled: !!process.env.CRUNCHBASE_API_KEY
    },
    {
      name: 'reddit',
      type: 'api',
      endpoint: 'https://www.reddit.com',
      rateLimit: 60,
      enabled: true // No API key required for public endpoints
    },
    {
      name: 'hackernews',
      type: 'api',
      endpoint: 'https://hn.algolia.com/api/v1',
      rateLimit: 10000,
      enabled: true
    },
    {
      name: 'github',
      type: 'api',
      endpoint: 'https://api.github.com',
      apiKey: process.env.GITHUB_TOKEN,
      rateLimit: 5000,
      enabled: !!process.env.GITHUB_TOKEN
    }
  ];
  
  return sources.filter(source => source.enabled);
}

function calculateEstimatedTime(context: CompanyContext): string {
  const baseTime = 60; // 1 minute base
  const categoryTime = context.monitoringSettings.categories.length * 15; // 15 seconds per category
  const competitorTime = context.competitors.length * 10; // 10 seconds per competitor
  
  const totalSeconds = baseTime + categoryTime + competitorTime;
  const minutes = Math.ceil(totalSeconds / 60);
  
  return `${minutes}-${minutes + 1} minutes`;
}

function calculateOverallConfidence(data: any): number {
  // Calculate weighted confidence based on data quality and sources
  const intelligenceConfidence = data.recentIntelligence
    .reduce((sum: number, item: any) => sum + (item.confidence || 0.7), 0) / data.recentIntelligence.length;
  
  const sourceHealthScore = data.dataSourceHealth
    .filter((source: any) => source.status === 'healthy').length / data.dataSourceHealth.length;
  
  return Math.round((intelligenceConfidence * 0.6 + sourceHealthScore * 0.4) * 100);
}

// Mock data generators for real-time dashboard (replace with actual data queries in production)
function generateMockIntelligence(categories: string[], limit: number) {
  const intelligence = [];
  const sources = ['News API', 'Reddit', 'Hacker News', 'Crunchbase', 'Google Trends'];
  
  for (let i = 0; i < Math.min(limit, 50); i++) {
    intelligence.push({
      id: `intel-${Date.now()}-${i}`,
      category: categories?.[i % categories.length] || 'news',
      source: sources[i % sources.length],
      title: `Intelligence Item ${i + 1}`,
      summary: `Relevant intelligence data collected from ${sources[i % sources.length]}`,
      confidence: 0.7 + Math.random() * 0.3,
      relevanceScore: 60 + Math.random() * 40,
      timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
      processed: true
    });
  }
  
  return intelligence;
}

function generateMockThreats() {
  return [
    {
      id: `threat-${Date.now()}-1`,
      type: 'competitive',
      severity: 'high',
      title: 'Competitor Price Reduction Detected',
      description: 'Major competitor reduced pricing by 15% on enterprise tier',
      source: 'Competitor Intelligence Agent',
      confidence: 0.92,
      actionRequired: true,
      recommendations: ['Review pricing strategy', 'Assess competitive response'],
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    },
    {
      id: `threat-${Date.now()}-2`,
      type: 'market',
      severity: 'medium',
      title: 'Market Sentiment Shift',
      description: 'Negative sentiment trend detected in industry discussions',
      source: 'News Intelligence Agent',
      confidence: 0.75,
      actionRequired: false,
      recommendations: ['Monitor closely', 'Prepare PR response'],
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000)
    }
  ];
}

function generateMockOpportunities() {
  return [
    {
      id: `opp-${Date.now()}-1`,
      title: 'Emerging Technology Trend',
      description: 'Growing interest in edge AI applications detected',
      confidence: 85,
      marketSize: '$2.3B',
      difficulty: 'medium',
      timeframe: 'short',
      source: 'market',
      evidence: ['Google Trends increase', 'Hacker News discussions', 'GitHub activity'],
      recommendations: ['Research market entry', 'Assess technical feasibility'],
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000)
    },
    {
      id: `opp-${Date.now()}-2`,
      title: 'Competitor Funding Gap',
      description: 'Key competitor showing signs of funding constraints',
      confidence: 78,
      marketSize: '$500M',
      difficulty: 'low',
      timeframe: 'immediate',
      source: 'funding',
      evidence: ['Reduced hiring', 'Delayed product releases'],
      recommendations: ['Accelerate sales efforts', 'Target their customers'],
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000)
    }
  ];
}

function generateMockAgentStatus(categories: string[]) {
  return categories.map(category => ({
    category,
    status: 'active',
    lastCollection: new Date(Date.now() - Math.random() * 10 * 60 * 1000), // Last 10 minutes
    dataPointsCollected: Math.floor(Math.random() * 50) + 10,
    errorCount: Math.floor(Math.random() * 3),
    healthScore: 0.8 + Math.random() * 0.2, // 80-100%
    nextCollection: new Date(Date.now() + Math.random() * 30 * 60 * 1000) // Next 30 minutes
  }));
}

function generateMockSourceHealth() {
  const sources = ['News API', 'Reddit API', 'Hacker News', 'Google Trends', 'Crunchbase', 'GitHub'];
  
  return sources.map(source => ({
    name: source,
    status: Math.random() > 0.1 ? 'healthy' : 'degraded', // 90% healthy
    lastCheck: new Date(Date.now() - Math.random() * 5 * 60 * 1000), // Last 5 minutes
    responseTime: Math.floor(Math.random() * 500) + 100, // 100-600ms
    errorRate: Math.random() * 0.05, // 0-5% error rate
    rateLimit: {
      remaining: Math.floor(Math.random() * 100),
      resetTime: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
    }
  }));
}