import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const SOURCE_CONFIGS: Record<string, { schedule: 'hourly' | 'daily' }> = {
  'google-trends': { schedule: 'hourly' },
  'news-rss': { schedule: 'hourly' },
  github: { schedule: 'hourly' },
  reddit: { schedule: 'hourly' },
  gdelt: { schedule: 'daily' },
  'sec-edgar': { schedule: 'daily' },
  'product-hunt': { schedule: 'daily' },
  patents: { schedule: 'daily' },
};

function mapStatus(status: string): 'healthy' | 'degraded' | 'failed' | 'never_run' {
  if (status === 'SUCCESS' || status === 'SUCCESS_EMPTY') return 'healthy';
  if (status.startsWith('FAILED')) return 'failed';
  return 'degraded';
}

export async function GET() {
  try {
    if (!prisma) {
      return NextResponse.json({ overall_status: 'incomplete', sources: [] });
    }

    const latestRuns = await prisma.$queryRaw<
      Array<{
        source: string;
        runTime: Date;
        recordsProcessed: number;
        recordsRejected: number;
        status: string;
      }>
    >`
      SELECT DISTINCT ON ("source")
        "source",
        "runTime",
        "recordsProcessed",
        "recordsRejected",
        "status"
      FROM "pipeline_runs"
      ORDER BY "source", "runTime" DESC
    `;

    const runBySource = new Map(latestRuns.map((run) => [run.source, run]));
    const sources = Object.entries(SOURCE_CONFIGS).map(([source, config]) => {
      const run = runBySource.get(source);
      if (!run) {
        return {
          source,
          last_run_time: null,
          records_processed: 0,
          records_rejected: 0,
          status: 'never_run',
          schedule: config.schedule,
        };
      }

      return {
        source,
        last_run_time: run.runTime.toISOString(),
        records_processed: run.recordsProcessed,
        records_rejected: run.recordsRejected,
        status: mapStatus(run.status),
        schedule: config.schedule,
      };
    });

    const overallStatus = sources.every((source) => source.status === 'healthy')
      ? 'healthy'
      : sources.some((source) => source.status === 'never_run')
        ? 'incomplete'
        : 'degraded';

    return NextResponse.json({ overall_status: overallStatus, sources });
  } catch (error) {
    const orchestratorUrl = process.env.ORCHESTRATOR_URL ?? process.env.NEXT_PUBLIC_ORCHESTRATOR_URL;
    if (orchestratorUrl) {
      try {
        const res = await fetch(`${orchestratorUrl}/health`, { next: { revalidate: 60 } });
        if (res.ok) {
          return NextResponse.json(await res.json());
        }
      } catch {
        // fall through
      }
    }

    console.error('[api/pipeline/health] failed:', error);
    return NextResponse.json({ error: 'Failed to load pipeline health' }, { status: 500 });
  }
}
