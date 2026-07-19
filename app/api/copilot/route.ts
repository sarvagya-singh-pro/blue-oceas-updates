import { NextResponse } from 'next/server';
import { analyzeCompetitor } from '@/lib/agents/competitor-intelligence';

export async function POST(req: Request) {
  try {
    const { action, payload } = await req.json();

    // Lightweight Router/Orchestrator
    if (action === 'analyze_competitor') {
      if (!payload.competitorName) {
        return NextResponse.json({ error: 'competitorName is required' }, { status: 400 });
      }

      // In a real multi-agent scenario, we might trigger multiple agents in parallel here
      // and combine their results. For now, we delegate to the Competitor Intelligence agent.
      const analysis = await analyzeCompetitor(payload.competitorName);
      
      return NextResponse.json(analysis);
    }

    return NextResponse.json({ error: 'Unknown action or agent route' }, { status: 404 });
  } catch (error: any) {
    console.error('Copilot API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
