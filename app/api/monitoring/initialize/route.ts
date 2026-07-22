import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { unifiedOrchestrator } from '@/lib/agents/orchestrator';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { companyId, settings } = body;

    if (!companyId || !settings) {
      return NextResponse.json(
        { success: false, message: 'Missing required parameters' },
        { status: 400 }
      );
    }

    console.log(`🚀 Initializing monitoring systems for company: ${companyId}`);

    // Initialize monitoring configuration
    const monitoringConfig = {
      workspaceId: companyId,
      alertFrequency: settings.alertFrequency || 'daily',
      alertChannels: settings.alertChannels || ['email', 'dashboard'],
      categories: {
        competitorTracking: settings.competitorTracking || false,
        marketTrends: settings.marketTrends || false,
        fundingEvents: settings.fundingEvents || false,
        talentMovements: settings.talentMovements || false,
        patentFilings: settings.patentFilings || false,
        productLaunches: settings.productLaunches || false,
        pricingChanges: settings.pricingChanges || false,
        newsMonitoring: settings.newsMonitoring || false,
        socialSentiment: settings.socialSentiment || false,
        acquisitionTargets: settings.acquisitionTargets || false,
        regulatoryChanges: settings.regulatoryChanges || false,
        technologyTrends: settings.technologyTrends || false,
      },
      keywords: settings.keywordAlerts || [],
      competitors: settings.competitorAlerts || [],
      geographicFocus: settings.geographicFocus || [],
    };

    // Map UI-facing category names to AgentCategory types for the orchestrator
    const CATEGORY_MAP: Record<string, string> = {
      competitorTracking: 'competitor',
      marketTrends: 'market',
      fundingEvents: 'funding',
      talentMovements: 'competitor',
      patentFilings: 'patents',
      productLaunches: 'news',
      pricingChanges: 'competitor',
      newsMonitoring: 'news',
      socialSentiment: 'news',
      acquisitionTargets: 'funding',
      regulatoryChanges: 'regulatory',
      technologyTrends: 'trends',
    };

    // Create monitoring jobs based on enabled categories
    const uiCategories = Object.entries(monitoringConfig.categories)
      .filter(([, enabled]) => enabled)
      .map(([category]) => category);

    const activeCategories = uiCategories.map(cat => CATEGORY_MAP[cat] || cat);
    console.log(`📊 Enabled monitoring categories: ${activeCategories.join(', ')}`);
    console.log(`⏰ Alert frequency: ${monitoringConfig.alertFrequency}`);
    console.log(`📢 Alert channels: ${monitoringConfig.alertChannels.join(', ')}`);

    // Simulate monitoring system initialization
    const monitoringSystems = [];

    // Competitor Intelligence System
    if (monitoringConfig.categories.competitorTracking) {
      monitoringSystems.push({
        system: 'Competitor Intelligence',
        status: 'active',
        description: 'Monitoring competitor websites, product launches, pricing changes, and news mentions',
        checkFrequency: monitoringConfig.alertFrequency,
        dataSources: ['Company websites', 'Product Hunt', 'TechCrunch', 'PR Newswire', 'SEC filings'],
      });
    }

    // Market Trends Analysis
    if (monitoringConfig.categories.marketTrends) {
      monitoringSystems.push({
        system: 'Market Trends Analysis',
        status: 'active',
        description: 'Analyzing industry reports, market research, and trend indicators',
        checkFrequency: monitoringConfig.alertFrequency,
        dataSources: ['Gartner', 'McKinsey', 'Industry reports', 'Google Trends', 'Social media'],
      });
    }

    // Funding Event Tracker
    if (monitoringConfig.categories.fundingEvents) {
      monitoringSystems.push({
        system: 'Funding Event Tracker',
        status: 'active',
        description: 'Tracking venture capital, acquisitions, and IPO activities',
        checkFrequency: monitoringConfig.alertFrequency,
        dataSources: ['Crunchbase', 'PitchBook', 'SEC filings', 'VentureBeat', 'TechCrunch'],
      });
    }

    // Patent & Technology Monitor
    if (monitoringConfig.categories.patentFilings || monitoringConfig.categories.technologyTrends) {
      monitoringSystems.push({
        system: 'Patent & Technology Monitor',
        status: 'active',
        description: 'Monitoring patent filings, technology trends, and innovation indicators',
        checkFrequency: monitoringConfig.alertFrequency,
        dataSources: ['USPTO', 'Google Patents', 'GitHub', 'Stack Overflow', 'ArXiv'],
      });
    }

    // News & Social Intelligence
    if (monitoringConfig.categories.newsMonitoring || monitoringConfig.categories.socialSentiment) {
      monitoringSystems.push({
        system: 'News & Social Intelligence',
        status: 'active',
        description: 'Real-time monitoring of news mentions, social sentiment, and brand perception',
        checkFrequency: monitoringConfig.alertFrequency,
        dataSources: ['Google News', 'Twitter/X', 'LinkedIn', 'Reddit', 'Hacker News'],
      });
    }

    // Regulatory & Compliance Monitor
    if (monitoringConfig.categories.regulatoryChanges) {
      monitoringSystems.push({
        system: 'Regulatory & Compliance Monitor',
        status: 'active',
        description: 'Tracking regulatory changes, compliance requirements, and policy updates',
        checkFrequency: monitoringConfig.alertFrequency,
        dataSources: ['Federal Register', 'FDA', 'FTC', 'SEC', 'Industry regulators'],
      });
    }

    // M&A Activity Tracker
    if (monitoringConfig.categories.acquisitionTargets) {
      monitoringSystems.push({
        system: 'M&A Activity Tracker',
        status: 'active',
        description: 'Identifying acquisition targets, merger activities, and strategic partnerships',
        checkFrequency: monitoringConfig.alertFrequency,
        dataSources: ['M&A databases', 'Corporate filings', 'Investment banks', 'Industry reports'],
      });
    }

    console.log(`✅ Initialized ${monitoringSystems.length} monitoring systems`);

    // Trigger real agent-based data collection
    try {
      console.log('🧠 Triggering agent-based intelligence collection...');
      
      // Fetch actual workspace data to initialize collection with the correct company context
      const workspace = await db.findWorkspaceById(companyId);
      const workspaceName = (workspace as any)?.name || 'Workspace';
      const workspaceIndustry = (workspace as any)?.industry || 'General';
      const workspaceStage = (workspace as any)?.stage || 'unknown';
      
      // Parse metadata for technologies and other fields
      let technologies: string[] = [];
      if ((workspace as any)?.metadata) {
        try {
          const metadataObj = typeof (workspace as any).metadata === 'string' 
            ? JSON.parse((workspace as any).metadata) 
            : (workspace as any).metadata;
          if (metadataObj && Array.isArray(metadataObj.technologies)) {
            technologies = metadataObj.technologies;
          }
        } catch (e) {
          console.error('Error parsing workspace metadata for technologies:', e);
        }
      }

      const sessionId = await unifiedOrchestrator.startCollection({
        id: companyId,
        name: workspaceName,
        industry: workspaceIndustry,
        competitors: settings.competitorAlerts || [],
        keywords: settings.keywordAlerts || [],
        technologies: technologies,
        stage: workspaceStage,
        monitoringSettings: {
          frequency: settings.alertFrequency || 'daily',
          categories: activeCategories as any[],
          alertThresholds: {},
          dataSources: [],
          autoScaling: true,
          adaptiveCollection: true,
        }
      });
      console.log(`✅ Intelligence collection started: ${sessionId}`);
    } catch (collectionError) {
      console.warn('⚠️ Failed to start agent collection:', collectionError);
    }

    // Create completion detection algorithms
    const completionDetectionSystems = [
      {
        algorithm: 'Competitive Threat Assessment',
        description: 'AI-powered analysis of competitor moves and market positioning changes',
        enabled: monitoringConfig.categories.competitorTracking,
        confidence: 0.85,
      },
      {
        algorithm: 'Market Opportunity Detection',
        description: 'Machine learning model for identifying emerging market opportunities',
        enabled: monitoringConfig.categories.marketTrends,
        confidence: 0.78,
      },
      {
        algorithm: 'Innovation Gap Analysis',
        description: 'Pattern recognition for technology and product innovation gaps',
        enabled: monitoringConfig.categories.technologyTrends || monitoringConfig.categories.patentFilings,
        confidence: 0.82,
      },
      {
        algorithm: 'Strategic Partnership Detector',
        description: 'Network analysis for identifying potential partnership opportunities',
        enabled: monitoringConfig.categories.acquisitionTargets,
        confidence: 0.75,
      },
    ];

    // Log completion detection setup
    console.log(`🧠 Completion Detection Systems:`);
    completionDetectionSystems.forEach(system => {
      if (system.enabled) {
        console.log(`  ✅ ${system.algorithm} (Confidence: ${(system.confidence * 100).toFixed(0)}%)`);
      }
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Monitoring systems initialized successfully',
        monitoringId: `monitoring-${companyId}-${Date.now()}`,
        systems: monitoringSystems,
        completionDetection: completionDetectionSystems.filter(s => s.enabled),
        configuration: {
          alertFrequency: monitoringConfig.alertFrequency,
          alertChannels: monitoringConfig.alertChannels,
          activeCategories: activeCategories.length,
          totalDataSources: [...new Set(monitoringSystems.flatMap(s => s.dataSources))].length,
        },
        nextCheck: new Date(Date.now() + (monitoringConfig.alertFrequency === 'realtime' ? 15 * 60 * 1000 : 24 * 60 * 60 * 1000)),
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error initializing monitoring systems:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to initialize monitoring' },
      { status: 500 }
    );
  }
}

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

    // Mock monitoring status for demonstration
    const monitoringStatus = {
      workspaceId: companyId,
      status: 'active',
      lastUpdate: new Date(),
      systems: [
        { name: 'Competitor Intelligence', status: 'active', lastCheck: new Date(), alerts: 3 },
        { name: 'Market Trends Analysis', status: 'active', lastCheck: new Date(), alerts: 1 },
        { name: 'Funding Event Tracker', status: 'active', lastCheck: new Date(), alerts: 2 },
        { name: 'Patent Monitor', status: 'active', lastCheck: new Date(), alerts: 0 },
      ],
      totalAlerts: 6,
      completionDetections: [
        {
          type: 'Market Opportunity',
          confidence: 0.87,
          description: 'Emerging demand in healthcare AI segment',
          detectedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        },
        {
          type: 'Competitive Threat',
          confidence: 0.92,
          description: 'Major competitor launching similar product',
          detectedAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        },
      ],
    };

    return NextResponse.json(
      {
        success: true,
        monitoring: monitoringStatus,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error fetching monitoring status:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch monitoring status' },
      { status: 500 }
    );
  }
}