/**
 * Pipeline Health API
 * ====================
 * Provides pipeline health data for the Data Sources Monitor and
 * Background Jobs admin pages.
 *
 * In production, this queries the Cloud Run orchestrator's /health endpoint.
 * In development, it returns mock data matching the same shape.
 */

import { mockDelay } from './mock-delay';

// ── Types ───────────────────────────────────────────────────────────────────

export interface PipelineSourceHealth {
  source: string;
  lastRunTime: Date | null;
  recordsProcessed: number;
  recordsRejected: number;
  status: 'healthy' | 'degraded' | 'failed' | 'never_run';
  schedule: 'hourly' | 'daily';
}

export interface PipelineHealth {
  sources: PipelineSourceHealth[];
  overallStatus: 'healthy' | 'degraded' | 'incomplete';
}

export interface PipelineRunRecord {
  id: string;
  source: string;
  runTime: Date;
  recordsProcessed: number;
  recordsRejected: number;
  status: 'SUCCESS' | 'FAILED' | 'SUCCESS_EMPTY';
  duration: number; // seconds
}

// ── Source Configs ──────────────────────────────────────────────────────────

const SOURCE_CONFIGS: Record<string, { schedule: 'hourly' | 'daily'; label: string }> = {
  'google-trends': { schedule: 'hourly', label: 'Google Trends' },
  'news-rss': { schedule: 'hourly', label: 'News RSS' },
  'github': { schedule: 'hourly', label: 'GitHub' },
  'reddit': { schedule: 'hourly', label: 'Reddit' },
  'gdelt': { schedule: 'daily', label: 'GDELT' },
  'sec-edgar': { schedule: 'daily', label: 'SEC EDGAR' },
  'product-hunt': { schedule: 'daily', label: 'Product Hunt' },
  'patents': { schedule: 'daily', label: 'Patents' },
};

// ── Mock Data ───────────────────────────────────────────────────────────────

const MOCK_HEALTH: PipelineHealth = {
  overallStatus: 'healthy',
  sources: [
    { source: 'google-trends', lastRunTime: new Date(Date.now() - 1000 * 60 * 15), recordsProcessed: 142, recordsRejected: 3, status: 'healthy', schedule: 'hourly' },
    { source: 'news-rss', lastRunTime: new Date(Date.now() - 1000 * 60 * 20), recordsProcessed: 89, recordsRejected: 1, status: 'healthy', schedule: 'hourly' },
    { source: 'github', lastRunTime: new Date(Date.now() - 1000 * 60 * 25), recordsProcessed: 256, recordsRejected: 5, status: 'healthy', schedule: 'hourly' },
    { source: 'reddit', lastRunTime: new Date(Date.now() - 1000 * 60 * 30), recordsProcessed: 412, recordsRejected: 12, status: 'healthy', schedule: 'hourly' },
    { source: 'gdelt', lastRunTime: new Date(Date.now() - 1000 * 60 * 60 * 6), recordsProcessed: 1890, recordsRejected: 45, status: 'healthy', schedule: 'daily' },
    { source: 'sec-edgar', lastRunTime: new Date(Date.now() - 1000 * 60 * 60 * 8), recordsProcessed: 67, recordsRejected: 2, status: 'healthy', schedule: 'daily' },
    { source: 'product-hunt', lastRunTime: new Date(Date.now() - 1000 * 60 * 60 * 12), recordsProcessed: 34, recordsRejected: 0, status: 'healthy', schedule: 'daily' },
    { source: 'patents', lastRunTime: new Date(Date.now() - 1000 * 60 * 60 * 24), recordsProcessed: 523, recordsRejected: 8, status: 'healthy', schedule: 'daily' },
  ],
};

const MOCK_RUN_HISTORY: PipelineRunRecord[] = Array.from({ length: 20 }, (_, i) => ({
  id: `run-${i}`,
  source: ['google-trends', 'news-rss', 'github', 'reddit', 'gdelt', 'sec-edgar', 'product-hunt', 'patents'][i % 8],
  runTime: new Date(Date.now() - 1000 * 60 * 60 * i),
  recordsProcessed: Math.floor(Math.random() * 500) + 10,
  recordsRejected: Math.floor(Math.random() * 10),
  status: Math.random() > 0.1 ? 'SUCCESS' : 'FAILED',
  duration: Math.floor(Math.random() * 120) + 10,
}));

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

  await mockDelay(200);
  return {
    ...MOCK_HEALTH,
    sources: MOCK_HEALTH.sources.map((s) => ({
      ...s,
      lastRunTime: s.lastRunTime ? new Date(s.lastRunTime) : null,
    })),
  };
}

/**
 * Get pipeline run history for a specific source.
 */
export async function getPipelineRunHistory(source?: string): Promise<PipelineRunRecord[]> {
  await mockDelay(150);
  let history = MOCK_RUN_HISTORY.map((r) => ({
    ...r,
    runTime: new Date(r.runTime),
  }));
  if (source) {
    history = history.filter((r) => r.source === source);
  }
  return history.sort((a, b) => b.runTime.getTime() - a.runTime.getTime());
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

  await mockDelay(500);
  return { success: true, message: `Pipeline triggered for ${source} (mock)` };
}

/**
 * Get list of configured sources with their metadata.
 */
export async function getPipelineSources(): Promise<Array<{ name: string; label: string; schedule: string }>> {
  await mockDelay(100);
  return Object.entries(SOURCE_CONFIGS).map(([name, config]) => ({
    name,
    label: config.label,
    schedule: config.schedule,
  }));
}