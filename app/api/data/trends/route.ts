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

    const { userId: clerkId } = await auth();
    let keywords: string[] = [];
    
    if (clerkId) {
      const user = await db.findUserByClerkId(clerkId);
      if (user) {
        const workspace = await db.getMostRecentWorkspace(user.id);
        if (workspace) {
          keywords.push((workspace as any).industry);
          
          const competitors = await prisma.competitor.findMany({
            where: { workspaceId: (workspace as any).id },
            select: { name: true }
          });
          
          competitors.forEach(c => {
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

    if (keywords.length === 0) {
      return NextResponse.json({ data: [] });
    }

    const where: any = {};
    if (source) where.source = source;
    where.keyword = {
      in: keywords,
      mode: 'insensitive'
    };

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
