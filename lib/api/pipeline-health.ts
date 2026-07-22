"use server";

/**
 * Pipeline Health API
 * ====================
 * Provides pipeline health data for the Data Sources Monitor and
 * Background Jobs admin pages.
 *
 * In production, this queries the Cloud Run orchestrator's /health endpoint.
 * In development, it returns mock data matching the same shape.
 */

import { prisma } from '@/lib/prisma';

export interface PipelineSourceHealth {
  source: string;
  lastRunTime: Date | null;
  recordsProcessed: number;
  recordsRejected: number;
  status: 'healthy' | 'degraded' | 'failed' | 'incomplete';
  schedule: string;
}

export interface PipelineHealth {
  overallStatus: string;
  sources: PipelineSourceHealth[];
}

export interface PipelineRunRecord {
  id: string;
  source: string;
  runTime: Date;
  recordsProcessed: number;
  recordsRejected: number;
  status: string;
  duration: number;
}

// ── API Functions ───────────────────────────────────────────────────────────

/**
 * Get pipeline health status for all sources.
 * In production, this calls the Cloud Run orchestrator's /health endpoint.
 */
export async function getPipelineHealth(): Promise<PipelineHealth> {
  const apiUrl = process.env.NEXT_PUBLIC_APP_URL
    ? `${process.env.NEXT_PUBLIC_APP_URL}/api/pipeline/health`
    : '/api/pipeline/health';

  try {
    const res = await fetch(apiUrl, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const data = await res.json();
      return {
        overallStatus: data.overall_status,
        sources: data.sources.map((s: any) => ({
          source: s.source,
          lastRunTime: s.last_run_time ? new Date(s.last_run_time) : null,
          recordsProcessed: s.records_processed,
          recordsRejected: s.records_rejected,
          status: s.status,
          schedule: s.schedule,
        })),
      };
    }
  } catch (e) {
    console.warn('[pipeline-health] Failed to fetch from API, using mock:', e);
  }

  const orchestratorUrl = process.env.NEXT_PUBLIC_ORCHESTRATOR_URL;
  if (orchestratorUrl) {
    try {
      const res = await fetch(`${orchestratorUrl}/health`, {
        next: { revalidate: 60 },
      });
      if (res.ok) {
        const data = await res.json();
        return {
          overallStatus: data.overall_status,
          sources: data.sources.map((s: any) => ({
            source: s.source,
            lastRunTime: s.last_run_time ? new Date(s.last_run_time) : null,
            recordsProcessed: s.records_processed,
            recordsRejected: s.records_rejected,
            status: s.status,
            schedule: s.schedule,
          })),
        };
      }
    } catch (e) {
      console.warn('[pipeline-health] Failed to fetch from orchestrator, using mock:', e);
    }
  }

  try {
    const runs = await prisma.pipelineRun.findMany({
      orderBy: { runTime: 'desc' },
      take: 20
    });
    
    return {
      overallStatus: 'healthy',
      sources: runs.map(r => ({
        source: r.source,
        lastRunTime: r.runTime,
        recordsProcessed: r.recordsProcessed,
        recordsRejected: r.recordsRejected,
        status: r.status === 'SUCCESS' ? 'healthy' : r.status === 'FAILED' ? 'failed' : 'degraded',
        schedule: 'hourly'
      }))
    };
  } catch (error) {
    console.error('Failed to get pipeline health from DB:', error);
    return { overallStatus: 'incomplete', sources: [] };
  }
}

export async function getPipelineRunHistory(source?: string): Promise<PipelineRunRecord[]> {
  try {
    const runs = await prisma.pipelineRun.findMany({
      where: source ? { source } : undefined,
      orderBy: { runTime: 'desc' },
      take: 20
    });
    
    return runs.map(r => ({
      id: r.id,
      source: r.source,
      runTime: r.runTime,
      recordsProcessed: r.recordsProcessed,
      recordsRejected: r.recordsRejected,
      status: (r.status as any) || 'SUCCESS',
      duration: 0
    }));
  } catch (error) {
    console.error('Failed to fetch run history:', error);
    return [];
  }
}

/**
 * Trigger a pipeline run for a specific source.
 */
export async function triggerPipelineRun(source: string): Promise<{ success: boolean; message: string }> {
  const orchestratorUrl = process.env.NEXT_PUBLIC_ORCHESTRATOR_URL;

  if (orchestratorUrl) {
    try {
      const res = await fetch(`${orchestratorUrl}/trigger/${source}`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = await res.json();
        return { success: true, message: data.message };
      }
      return { success: false, message: 'Failed to trigger pipeline' };
    } catch (e) {
      return { success: false, message: `Error: ${e}` };
    }
  }

  return { success: true, message: `Pipeline trigger requested for ${source}` };
}

/**
 * Get list of configured sources with their metadata.
 */
export async function getPipelineSources(): Promise<Array<{ name: string; label: string; schedule: string }>> {
  return [];
}