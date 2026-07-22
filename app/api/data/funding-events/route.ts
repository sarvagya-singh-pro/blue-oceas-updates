import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    if (!prisma) return NextResponse.json({ data: [] }, { status: 500 });
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const source = searchParams.get('source');
    
    const { userId: clerkId } = await auth();
    let targetCompanyNames: string[] = [];
    if (clerkId) {
      const user = await db.findUserByClerkId(clerkId);
      if (user) {
        const workspace = await db.getMostRecentWorkspace(user.id);
        if (workspace) {
          targetCompanyNames.push((workspace as any).name);
          const competitors = await prisma.competitor.findMany({
            where: { workspaceId: (workspace as any).id },
            select: { name: true }
          });
          targetCompanyNames.push(...competitors.map(c => c.name));
        }
      }
    }

    if (targetCompanyNames.length === 0) {
      // Isolate data: if they have no workspace or competitors, don't show any funding events
      return NextResponse.json({ data: [] });
    }

    const where: any = {};
    if (source) where.source = source;
    where.companyName = {
      in: targetCompanyNames,
      mode: 'insensitive'
    };

    const events = await prisma.fundingEvent.findMany({ 
      where, 
      orderBy: { announcedAt: 'desc' }, 
      take: Math.min(limit, 100) 
    });
    return NextResponse.json({ data: events });
  } catch (error) {
    console.error('Failed to fetch funding events:', error);
    return NextResponse.json({ data: [] }, { status: 500 });
  }
}