import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { discoverCompetitors } from '@/lib/agents/competitor-discovery';
import { setWorkspaceCookie } from '@/lib/cookies';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      // Basic Company Info
      name,
      industry,
      stage,
      country,
      teamSize,
      website,
      description,
      
      // Market Context
      competitors,
      targetMarkets,
      businessModel,
      keyProducts,
      technologies,
      valueProposition,
      
      // Financial & Growth
      revenue,
      growth,
      customers,
      fundingHistory,
      
      // Strategic Intelligence
      competitiveAdvantages,
      threats,
      opportunities,
      
      // Team & Operations
      keyPersonnel,
      partnerships,
      distributionChannels,
      
      // Privacy & Compliance
      dataPrivacyLevel,
      complianceRequirements,
      
      // Social Media & Digital Presence
      socialMediaHandles,
      
      // Auto-monitoring Settings
      autoMonitoringSettings,
      
      // Metadata
      profileCompleteness,
      autoMonitoringEnabled,
    } = body;

    // Validate required fields
    if (!name || !industry || !stage || !country || !teamSize) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Auto-discover competitors when none provided
    let resolvedCompetitors: string[] = Array.isArray(competitors)
      ? competitors.filter((c: string) => c?.trim())
      : [];

    if (resolvedCompetitors.length === 0) {
      console.log(`🔍 Auto-discovering competitors for ${name} (${industry})...`);
      resolvedCompetitors = await discoverCompetitors({
        name,
        industry,
        description,
        valueProposition,
        keyProducts,
        technologies,
        businessModel,
        country,
        website,
      });
      console.log(`✅ Discovered ${resolvedCompetitors.length} competitors: ${resolvedCompetitors.join(', ')}`);
    }

    const { userId: clerkId } = await auth();
    let internalUserId = undefined;
    if (clerkId) {
      const user = await db.findUserByClerkId(clerkId);
      if (user) {
        internalUserId = user.id;
      }
    }

    // Create enhanced workspace with comprehensive company profile
    // organizationId is left null for now; Clerk org integration comes later
    const workspace = await db.createEnhancedWorkspace({
      // Basic info
      name,
      industry,
      stage,
      country,
      teamSize,
      website,
      description,
      valueProposition,
      businessModel,
      userId: internalUserId,
      
      // Arrays as JSON strings for database storage
      targetMarkets: JSON.stringify(targetMarkets || []),
      keyProducts: JSON.stringify(keyProducts || []),
      technologies: JSON.stringify(technologies || []),
      competitiveAdvantages: JSON.stringify(competitiveAdvantages || []),
      threats: JSON.stringify(threats || []),
      opportunities: JSON.stringify(opportunities || []),
      keyPersonnel: JSON.stringify(keyPersonnel || []),
      partnerships: JSON.stringify(partnerships || []),
      distributionChannels: JSON.stringify(distributionChannels || []),
      fundingHistory: JSON.stringify(fundingHistory || []),
      complianceRequirements: JSON.stringify(complianceRequirements || []),
      socialMediaHandles: JSON.stringify(socialMediaHandles || {}),
      autoMonitoringSettings: JSON.stringify(autoMonitoringSettings || {}),
      
      // Financial data
      revenue,
      growth,
      customers,
      
      // Privacy
      dataPrivacyLevel: dataPrivacyLevel || 'internal',
      
      // Metadata
      profileCompleteness: profileCompleteness || 0,
      autoMonitoringEnabled: autoMonitoringEnabled || true,
    });

    // Create competitor entries for intelligence tracking
    const competitorIds = [];
    if (resolvedCompetitors.length > 0) {
      for (const competitorName of resolvedCompetitors) {
        if (competitorName.trim()) {
          const competitor = await db.createEnhancedCompetitor({
            workspaceId: workspace.id,
            name: competitorName.trim(),
            domain: '', // Will be populated by agents later
            description: '',
            monitoringEnabled: autoMonitoringSettings?.competitorTracking !== false,
            alertKeywords: JSON.stringify([competitorName.trim().toLowerCase()]),
          });
          competitorIds.push(competitor.id);
        }
      }
    }

    // Initialize auto-monitoring systems and trigger data collection
    if (autoMonitoringEnabled && autoMonitoringSettings) {
      try {
        console.log(`🚀 Initializing auto-monitoring for workspace: ${workspace.id}`);
        console.log(`📊 Monitoring ${resolvedCompetitors.length} competitors`);
        console.log(`🎯 Active monitoring categories:`, Object.entries(autoMonitoringSettings)
          .filter(([key, value]) => typeof value === 'boolean' && value)
          .map(([key]) => key));
        console.log(`⏰ Alert frequency: ${autoMonitoringSettings.alertFrequency}`);
        console.log(`📢 Alert channels: ${autoMonitoringSettings.alertChannels?.join(', ')}`);

        // Create monitoring jobs placeholders for database tracking
        await db.createMonitoringJobs(workspace.id, {
          competitors: resolvedCompetitors,
          settings: autoMonitoringSettings,
          keywords: [...(autoMonitoringSettings.keywordAlerts || []), ...resolvedCompetitors],
          geographicFocus: autoMonitoringSettings.geographicFocus || [country],
        });

        // Trigger unified automated data collection
        const companyProfile = {
          id: workspace.id,
          name,
          industry,
          stage,
          country,
          teamSize,
          website: website || '',
          description: description || '',
          valueProposition: valueProposition || '',
          businessModel: businessModel || '',
          competitors: resolvedCompetitors,
          targetMarkets: targetMarkets || [],
          keyProducts: keyProducts || [],
          technologies: technologies || [],
          keywords: [...(autoMonitoringSettings.keywordAlerts || []), ...resolvedCompetitors],
          competitiveAdvantages: competitiveAdvantages || [],
          threats: threats || [],
          opportunities: opportunities || [],
          keyPersonnel: keyPersonnel || [],
          partnerships: partnerships || [],
          revenue: revenue || '',
          growth: growth || '',
          customers: customers || '',
          socialMediaHandles: socialMediaHandles || {},
          monitoringSettings: {
            frequency: autoMonitoringSettings.alertFrequency || 'daily',
            categories: Object.entries({
              competitor: autoMonitoringSettings.competitorTracking !== false,
              market: autoMonitoringSettings.marketTrends !== false,
              funding: autoMonitoringSettings.fundingEvents !== false,
              news: autoMonitoringSettings.newsMonitoring !== false,
              patents: autoMonitoringSettings.patentFilings !== false,
              regulatory: autoMonitoringSettings.regulatoryChanges === true
            })
            .filter(([, enabled]) => enabled)
            .map(([category]) => category),
            alertThresholds: {
              threatSeverity: 0.7,
              opportunityConfidence: 0.6,
              relevanceScore: 60
            },
            alertChannels: autoMonitoringSettings.alertChannels || ['email', 'dashboard'],
            autoScaling: true,
            adaptiveCollection: true,
            keywords: autoMonitoringSettings.keywordAlerts || [],
            geographicFocus: autoMonitoringSettings.geographicFocus || [country]
          }
        };

        // Start data collection using the unified intelligence API
        console.log('🚀 Triggering REAL data collection with Vertex AI...');
        
        const collectionResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/intelligence/real-data`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'start-real-collection',
            companyProfile,
            workspaceId: workspace.id
          })
        });

        if (collectionResponse.ok) {
          const collectionResult = await collectionResponse.json();
          console.log('✅ REAL Vertex AI data collection started:', collectionResult.sessionId);
          console.log('🤖 Active AI agents:', collectionResult.activeAgents?.join(', '));
        } else {
          console.warn('⚠️ Failed to start real data collection, but workspace created successfully');
          const errorText = await collectionResponse.text();
          console.error('Collection error details:', errorText);
        }

      } catch (monitoringError) {
        console.error('Failed to initialize monitoring systems:', monitoringError);
        // Continue with workspace creation even if monitoring setup fails
      }
    }

    // Set cookie with the new workspace
    await setWorkspaceCookie({
      id: workspace.id,
      name: workspace.name,
      industry: workspace.industry,
      stage: workspace.stage,
      revenue: revenue || '',
      growth: growth || '',
      customers: customers || '',
      teamSize: teamSize || '',
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Enhanced workspace created successfully with auto-monitoring enabled',
        companyId: workspace.id,
        workspace: {
          ...workspace,
          competitorCount: competitorIds.length,
          monitoringEnabled: autoMonitoringEnabled,
          profileCompleteness: profileCompleteness,
          competitors: resolvedCompetitors,
          autoDiscoveredCompetitors: !competitors?.length,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating enhanced workspace:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create workspace' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    let internalUserId = undefined;
    if (clerkId) {
      const user = await db.findUserByClerkId(clerkId);
      if (user) {
        internalUserId = user.id;
      }
    }

    // Get the most recently created active workspace for this user
    const workspace = await Promise.race([
      db.getMostRecentWorkspace(internalUserId),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database query timeout')), 5000)
      )
    ]) as any;

    if (!workspace) {
      return NextResponse.json(
        { success: false, message: 'No workspace found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        workspace,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error fetching workspace:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch workspace' },
      { status: 500 }
    );
  }
}
