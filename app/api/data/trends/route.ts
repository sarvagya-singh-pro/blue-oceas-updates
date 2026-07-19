/**
 * Trend signals API
 * Reads from Postgres `trend_signals` table synced from BigQuery.
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    if (!prisma) {
      return NextResponse.json({ data: [], error: 'Database not configured' }, { status: 500 });
    }

    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const source = searchParams.get('source');

    const where = source ? { source } : {};

    const trends = await prisma.trendSignal.findMany({
      where,
      orderBy: { observedAt: 'desc' },
      take: Math.min(limit, 100),
    });

    const formatted = trends.map((t: any) => ({
      trendId: t.trendId || undefined,
      keyword: t.keyword,
      source: t.source,
      searchVolume: t.searchVolume ?? undefined,
      momentum: t.momentum,
      relatedQueries: t.relatedQueries || undefined,
      observedAt: t.observedAt.toISOString(),
      ingestedAt: t.ingestedAt.toISOString(),
    }));

    return NextResponse.json({ data: formatted });
  } catch (error) {
    console.error('Failed to fetch trend signals:', error);
    return NextResponse.json({ data: [], error: 'Failed to fetch trend signals' }, { status: 500 });
  }
}
