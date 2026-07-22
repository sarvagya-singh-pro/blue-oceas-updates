import { NextRequest, NextResponse } from 'next/server';
import { discoverCompetitors } from '@/lib/agents/competitor-discovery';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, industry, description, valueProposition, keyProducts, technologies, businessModel, country, website } = body;

    if (!name || !industry) {
      return NextResponse.json(
        { success: false, message: 'Company name and industry are required' },
        { status: 400 }
      );
    }

    const competitors = await discoverCompetitors({
      name,
      industry,
      description,
      valueProposition,
      keyProducts,
      technologies,
      businessModel,
      country,
      website,
    });

    return NextResponse.json({
      success: true,
      competitors,
      autoDiscovered: true,
    });
  } catch (error: any) {
    console.error('Competitor discovery error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to discover competitors' },
      { status: 500 }
    );
  }
}
