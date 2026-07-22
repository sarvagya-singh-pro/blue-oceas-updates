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
    const workspaceId = searchParams.get('workspaceId');
    
    let activeWorkspaceId = workspaceId;
    if (!activeWorkspaceId) {
      const { userId: clerkId } = await auth();
      if (clerkId) {
        const user = await db.findUserByClerkId(clerkId);
        if (user) {
          const workspace = await db.getMostRecentWorkspace(user.id);
          if (workspace) {
            activeWorkspaceId = (workspace as any).id;
          }
        }
      }
    }

    if (!activeWorkspaceId) {
      // Return empty array to isolate user data and prevent leakage of unassociated seeded data
      return NextResponse.json({ data: [] });
    }

    const where: any = { workspaceId: activeWorkspaceId };
    const competitors = await prisma.competitor.findMany({ 
      where, 
      orderBy: { updatedAt: 'desc' }, 
      take: Math.min(limit, 100) 
    });
    return NextResponse.json({ data: competitors });
  } catch (error) {
    console.error('Failed to fetch competitors:', error);
    return NextResponse.json({ data: [] }, { status: 500 });
  }
}