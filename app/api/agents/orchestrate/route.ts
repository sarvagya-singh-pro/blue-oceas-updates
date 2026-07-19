import { NextRequest, NextResponse } from 'next/server';
import { runOrchestrator } from '@/lib/agents/research-agents';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const companyName = typeof body.companyName === 'string' ? body.companyName.trim() : '';

    if (!companyName) {
      return NextResponse.json({ error: 'companyName is required' }, { status: 400 });
    }

    const result = await runOrchestrator(companyName);

    return NextResponse.json({
      company: result.company,
      analysis: result.analysis,
      executiveBrief: result.executiveBrief,
      executionTime: result.executionTime,
    });
  } catch (error) {
    console.error('/api/agents/orchestrate error:', error);
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}