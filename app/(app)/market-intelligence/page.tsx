import { prisma } from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { TrendingUp, Globe, BarChart3, Newspaper } from 'lucide-react';

const MARKET_METRICS: any[] = [];

let signals: any[] = [];
try {
  signals = await prisma.marketSignal.findMany({
    orderBy: { observedAt: 'desc' },
    take: 20,
  });
} catch (e) {
  console.warn('Failed to load market signals:', e);
}

export default async function MarketIntelligencePage() {
  const { userId } = await auth();
  if (!userId) redirect('/login');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Market Intelligence</h2>
        <p className="text-sm text-ink-500 mt-1">Aggregated market signals and competitive landscape analysis</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 stagger-children">
        {MARKET_METRICS.map((metric) => (
          <div key={metric.label} className="card p-4">
            <p className="text-xs text-ink-500 mb-1">{metric.label}</p>
            <p className="font-mono text-2xl font-semibold text-ink-900 tabular-nums">{metric.value}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-xs font-mono ${
                metric.trend === 'up' ? 'text-ocean-teal' : 
                metric.trend === 'neutral' ? 'text-amber' : 'text-ink-400'
              }`}>
                {metric.change}
              </span>
              {metric.trend === 'up' && <TrendingUp className="w-3 h-3 text-ocean-teal" />}
            </div>
          </div>
        ))}
      </div>

      {/* Market Signals Feed */}
      <div className="card">
        <div className="px-6 pt-5 pb-4 flex items-center justify-between">
          <h3 className="font-sans font-semibold text-sm text-ink-800">Live Market Signals</h3>
          <span className="text-xs font-mono px-2 py-1 rounded bg-ocean-teal/10 text-ocean-teal">
            {signals.length} active
          </span>
        </div>
        <div className="divide-y divide-ink-800">
          {signals.length === 0 && <p className="px-6 py-4 text-sm text-ink-500">No market signals available yet.</p>}
          {signals.map((signal: any) => {
            const relevance = Number(signal.relevanceScore || 0);
            const sentiment = Number(signal.sentiment || 0) > 0 ? 'positive' : Number(signal.sentiment || 0) < 0 ? 'negative' : 'neutral';
            const payload = typeof signal.payload === 'string' ? JSON.parse(signal.payload || '{}') : signal.payload || {};
            const title = payload.title || payload.headline || payload.name || 'Untitled signal';
            const source = signal.source || payload.source || 'Unknown';
            return (
              <div key={signal.id} className="px-6 py-4 hover:bg-ink-50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                      sentiment === 'positive' ? 'bg-ocean-teal' : sentiment === 'negative' ? 'bg-coral' : 'bg-amber'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-ink-800 font-medium">{title}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-ink-400 capitalize">{source}</span>
                        <span className="text-xs text-ink-400">•</span>
                        <span className="text-xs text-ink-400">{relevance}% relevance</span>
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs font-mono px-2 py-1 rounded flex-shrink-0 ${
                    sentiment === 'positive' ? 'bg-ocean-teal/10 text-ocean-teal' :
                    sentiment === 'negative' ? 'bg-coral/10 text-coral' : 'bg-amber/10 text-amber'
                  }`}>
                    {sentiment}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}