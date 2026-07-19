import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    if (!prisma) return NextResponse.json({ data: [] }, { status: 500 });
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const source = searchParams.get('source');
    const where: any = {};
    if (source) where.source = source;
    const events = await prisma.fundingEvent.findMany({ where, orderBy: { announcedAt: 'desc' }, take: Math.min(limit, 100) });
    return NextResponse.json({ data: events });
  } catch (error) {
    console.error('Failed to fetch funding events:', error);
    return NextResponse.json({ data: [] }, { status: 500 });
  }
}