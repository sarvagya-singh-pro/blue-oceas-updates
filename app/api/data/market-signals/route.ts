import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';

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

    const { userId: clerkId } = await auth();
    let targetEntityIds: string[] = [];
    let keywords: string[] = [];
    
    if (clerkId) {
      const user = await db.findUserByClerkId(clerkId);
      if (user) {
        const workspace = await db.getMostRecentWorkspace(user.id);
        if (workspace) {
          targetEntityIds.push((workspace as any).id);
          keywords.push((workspace as any).industry);
          
          const competitors = await prisma.competitor.findMany({
            where: { workspaceId: (workspace as any).id },
            select: { id: true, name: true }
          });
          
          competitors.forEach(c => {
            targetEntityIds.push(c.id);
            keywords.push(c.name);
          });
          
          try {
            const metadata = typeof (workspace as any).metadata === 'string'
              ? JSON.parse((workspace as any).metadata)
              : (workspace as any).metadata || {};
            if (metadata) {
              if (Array.isArray(metadata.keywords)) {
                keywords.push(...metadata.keywords);
              }
              if (Array.isArray(metadata.technologies)) {
                keywords.push(...metadata.technologies);
              }
            }
          } catch (e) {
            console.error('Error parsing workspace metadata for keywords:', e);
          }
        }
      }
    }

    if (targetEntityIds.length === 0) {
      return NextResponse.json({ data: [] });
    }

    const where: any = {};
    if (source) where.source = source;
    if (entityType) where.entityType = entityType;
    
    where.OR = [
      { entityId: { in: targetEntityIds } },
      { entityId: { in: keywords, mode: 'insensitive' } }
    ];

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
