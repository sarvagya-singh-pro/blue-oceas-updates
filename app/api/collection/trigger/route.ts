/**
 * Collection Trigger API - Starts automated data collection for new companies
 */

import { NextRequest, NextResponse } from 'next/server';
import { collectionOrchestrator } from '@/lib/collection/orchestrator';
import { CompanyProfile, MonitoringSettings } from '@/types/collection';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { companyId, companyProfile, monitoringSettings } = body;

    if (!companyId || !companyProfile || !monitoringSettings) {
      return NextResponse.json(
        { success: false, message: 'Missing required parameters: companyId, companyProfile, monitoringSettings' },
        { status: 400 }
      );
    }

    console.log(`🚀 Triggering data collection for company: ${companyProfile.name} (${companyId})`);

    // Validate company profile
    const validationResult = validateCompanyProfile(companyProfile);
    if (!validationResult.valid) {
      return NextResponse.json(
        { success: false, message: `Invalid company profile: ${validationResult.error}` },
        { status: 400 }
      );
    }

    // Validate monitoring settings
    const settingsValidation = validateMonitoringSettings(monitoringSettings);
    if (!settingsValidation.valid) {
      return NextResponse.json(
        { success: false, message: `Invalid monitoring settings: ${settingsValidation.error}` },
        { status: 400 }
      );
    }

    // Check if collection is already running for this company
    const existingStatus = collectionOrchestrator.getCollectionStatus(companyId);
    if (existingStatus && ['initializing', 'running'].includes(existingStatus.status)) {
      return NextResponse.json(
        {
          success: true,
          message: 'Collection already running',
          sessionId: existingStatus.sessionId,
          status: existingStatus.status,
          progress: existingStatus.progress
        },
        { status: 200 }
      );
    }

    // Start the collection process
    const sessionId = await collectionOrchestrator.startCollection(
      companyId,
      companyProfile,
      monitoringSettings
    );

    console.log(`✅ Data collection started successfully: ${sessionId}`);
    console.log(`📊 Enabled categories: ${Object.entries(monitoringSettings.categories).filter(([, enabled]) => enabled).map(([key]) => key).join(', ')}`);
    console.log(`🎯 Monitoring ${companyProfile.competitors.length} competitors`);
    console.log(`⏰ Alert frequency: ${monitoringSettings.alertFrequency}`);

    return NextResponse.json(
      {
        success: true,
        message: 'Data collection started successfully',
        sessionId,
        configuration: {
          companyName: companyProfile.name,
          industryFocus: companyProfile.industry,
          competitorCount: companyProfile.competitors.length,
          monitoringCategories: Object.entries(monitoringSettings.categories)
            .filter(([, enabled]) => enabled)
            .map(([category]) => category),
          alertFrequency: monitoringSettings.alertFrequency,
          alertChannels: monitoringSettings.alertChannels,
          estimatedInitialDataTime: calculateEstimatedTime(monitoringSettings),
        },
        nextSteps: [
          'Agents are initializing and beginning data collection',
          'Initial data will be available within 2-5 minutes',
          'Real-time updates will appear on your dashboard',
          'Email alerts will be sent based on your frequency settings'
        ]
      },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('Error triggering data collection:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: error.message || 'Failed to start data collection',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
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

    // Get collection status
    const status = collectionOrchestrator.getCollectionStatus(companyId);

    if (!status) {
      return NextResponse.json(
        { success: false, message: 'No collection found for this company' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        status: status.status,
        sessionId: status.sessionId,
        progress: status.progress,
        startedAt: status.startedAt,
        completedAt: status.completedAt,
        agentCount: status.agentCount,
        dataCollected: status.dataCollected,
        error: status.error
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('Error fetching collection status:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch collection status' },
      { status: 500 }
    );
  }
}

function validateCompanyProfile(profile: any): { valid: boolean; error?: string } {
  if (!profile.name || typeof profile.name !== 'string') {
    return { valid: false, error: 'Company name is required' };
  }

  if (!profile.industry || typeof profile.industry !== 'string') {
    return { valid: false, error: 'Industry is required' };
  }

  if (!profile.competitors || !Array.isArray(profile.competitors) || profile.competitors.length === 0) {
    return { valid: false, error: 'At least one competitor is required for data collection' };
  }

  if (profile.competitors.some((c: any) => !c || typeof c !== 'string')) {
    return { valid: false, error: 'All competitors must be valid strings' };
  }

  return { valid: true };
}

function validateMonitoringSettings(settings: any): { valid: boolean; error?: string } {
  if (!settings.alertFrequency || !['realtime', 'hourly', 'daily', 'weekly'].includes(settings.alertFrequency)) {
    return { valid: false, error: 'Valid alert frequency is required (realtime, hourly, daily, weekly)' };
  }

  if (!settings.alertChannels || !Array.isArray(settings.alertChannels)) {
    return { valid: false, error: 'Alert channels array is required' };
  }

  if (!settings.categories || typeof settings.categories !== 'object') {
    return { valid: false, error: 'Monitoring categories object is required' };
  }

  // Ensure at least one category is enabled
  const enabledCategories = Object.values(settings.categories).filter(Boolean);
  if (enabledCategories.length === 0) {
    return { valid: false, error: 'At least one monitoring category must be enabled' };
  }

  return { valid: true };
}

function calculateEstimatedTime(settings: MonitoringSettings): string {
  const enabledCategories = Object.entries(settings.categories).filter(([, enabled]) => enabled);
  
  // Base time calculation
  let estimatedMinutes = 2; // Base time
  
  // Add time based on enabled categories
  estimatedMinutes += enabledCategories.length * 0.5;
  
  // Add time based on alert frequency (more frequent = more initial setup)
  if (settings.alertFrequency === 'realtime') {
    estimatedMinutes += 1;
  }
  
  const maxMinutes = Math.ceil(estimatedMinutes);
  return maxMinutes <= 3 ? `${maxMinutes} minutes` : `${maxMinutes}-${maxMinutes + 2} minutes`;
}