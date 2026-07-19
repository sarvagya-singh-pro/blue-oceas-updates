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
    const entityType = searchParams.get('entityType');

    const where: any = {};
    if (source) where.source = source;
    if (entityType) where.entityType = entityType;

    const signals = await prisma.marketSignal.findMany({
      where,
      orderBy: { observedAt: 'desc' },
      take: Math.min(limit, 100),
    });

    const formatted = signals.map((s: any) => ({
      signalId: s.signalId || undefined,
      source: s.source,
      entityType: s.entityType,
      entityId: s.entityId,
      signalType: s.signalType,
      payload: s.payload,
      sentiment: s.sentiment ?? undefined,
      relevanceScore: s.relevanceScore ?? undefined,
      observedAt: s.observedAt.toISOString(),
      ingestedAt: s.ingestedAt.toISOString(),
    }));

    return NextResponse.json({ data: formatted });
  } catch (error) {
    console.error('Failed to fetch market signals:', error);
    return NextResponse.json({ data: [], error: 'Failed to fetch market signals' }, { status: 500 });
  }
}
