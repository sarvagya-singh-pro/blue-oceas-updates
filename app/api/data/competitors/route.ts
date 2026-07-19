import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    if (!prisma) return NextResponse.json({ data: [] }, { status: 500 });
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const workspaceId = searchParams.get('workspaceId');
    const where: any = {};
    if (workspaceId) where.workspaceId = workspaceId;
    const competitors = await prisma.competitor.findMany({ where, orderBy: { updatedAt: 'desc' }, take: Math.min(limit, 100) });
    return NextResponse.json({ data: competitors });
  } catch (error) {
    console.error('Failed to fetch competitors:', error);
    return NextResponse.json({ data: [] }, { status: 500 });
  }
}