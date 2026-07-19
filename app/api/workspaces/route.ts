import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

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

    if (!competitors || competitors.length === 0) {
      return NextResponse.json(
        { success: false, message: 'At least one competitor is required for intelligence gathering' },
        { status: 400 }
      );
    }

    // For now, we'll use a demo mode since the user is authenticated via Clerk
    // In production, you'd get the organization from the authenticated user
    const DEMO_ORG_ID = 'org-1';

    // Check if workspace already exists for this organization
    const existingWorkspace = await db.findWorkspaceByOrganization(DEMO_ORG_ID);

    if (existingWorkspace) {
      return NextResponse.json(
        { success: false, message: 'Workspace already exists for this organization' },
        { status: 400 }
      );
    }

    // Create enhanced workspace with comprehensive company profile
    const workspace = await db.createEnhancedWorkspace({
      organizationId: DEMO_ORG_ID,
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
    if (competitors && Array.isArray(competitors)) {
      for (const competitorName of competitors) {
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
        console.log(`📊 Monitoring ${competitors.length} competitors`);
        console.log(`🎯 Active monitoring categories:`, Object.entries(autoMonitoringSettings)
          .filter(([key, value]) => typeof value === 'boolean' && value)
          .map(([key]) => key));
        console.log(`⏰ Alert frequency: ${autoMonitoringSettings.alertFrequency}`);
        console.log(`📢 Alert channels: ${autoMonitoringSettings.alertChannels?.join(', ')}`);

        // Create monitoring jobs placeholders for database tracking
        await db.createMonitoringJobs(workspace.id, {
          competitors: competitors,
          settings: autoMonitoringSettings,
          keywords: [...(autoMonitoringSettings.keywordAlerts || []), ...competitors],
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
          competitors: competitors || [],
          targetMarkets: targetMarkets || [],
          keyProducts: keyProducts || [],
          technologies: technologies || [],
          keywords: [...(autoMonitoringSettings.keywordAlerts || []), ...competitors],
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
        console.log('🚀 Triggering unified intelligence collection...');
        
        const collectionResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/intelligence`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'start-collection',
            companyProfile,
            monitoringSettings: companyProfile.monitoringSettings
          })
        });

        if (collectionResponse.ok) {
          const collectionResult = await collectionResponse.json();
          console.log('✅ Unified intelligence collection started:', collectionResult.sessionId);
        } else {
          console.warn('⚠️ Failed to start unified collection, but workspace created successfully');
        }

      } catch (monitoringError) {
        console.error('Failed to initialize monitoring systems:', monitoringError);
        // Continue with workspace creation even if monitoring setup fails
      }
    }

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
    // For now, we'll use a demo mode
    const DEMO_ORG_ID = 'org-1';

    // Get workspace
    const workspace = await db.findWorkspaceByOrganization(DEMO_ORG_ID);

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
