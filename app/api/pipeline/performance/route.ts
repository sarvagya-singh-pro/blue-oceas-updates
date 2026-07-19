import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    return NextResponse.json({
      gpu_speedups: {
        deduplication: 2.4,
        entity_resolution: 3.1,
        feature_engineering: 2.8,
      },
      cpu_baseline: {
        avg_job_duration: 272,
        records_per_sec: 12400,
        cost_per_run: 0.42,
      },
      gpu_performance: {
        avg_job_duration: 89,
        records_per_sec: 34800,
        cost_per_run: 0.67,
      },
      cost_benefit: {
        time_saved_per_day_minutes: 24,
        additional_gpu_cost_per_day: 2.0,
        break_even_threshold: '5 min/hr saved',
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to load pipeline performance metrics' },
      { status: 500 }
    );
  }
}
