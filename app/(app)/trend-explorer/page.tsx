import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Search, TrendingUp, Calendar } from 'lucide-react';

export default async function TrendExplorerPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  let trends: any[] = [];
  try {
    const base = process.env.NEXT_PUBLIC_APP_URL || '';
    const res = await fetch(`${base}/api/data/trends?limit=20`, { next: { revalidate: 60 } });
    if (res.ok) {
      const json = await res.json();
      trends = json.data || [];
    }
  } catch (e) {
    console.warn('Failed to load trends:', e);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Trend Explorer</h2>
        <p className="text-sm text-ink-500 mt-1">Discover emerging trends and market signals</p>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
          <input
            type="text"
            placeholder="Explore trends..."
            className="w-full pl-9 pr-4 py-2 bg-ink-900 border border-ink-800 rounded-card text-sm text-ink-800 placeholder:text-ink-400 focus:outline-none focus:border-periwinkle"
          />
        </div>
        <button className="btn-primary">Analyze</button>
      </div>

      {/* Trends Grid */}
      <div className="space-y-3">
        {trends.length === 0 && <p className="text-sm text-ink-500">No trends available yet.</p>}
        {trends.map((trend) => {
          const momentum = Number(trend.momentum || 0);
          const sentiment = momentum > 0 ? 'positive' : momentum < 0 ? 'negative' : 'neutral';
          const volume = trend.searchVolume != null ? `${trend.searchVolume}` : undefined;
          const change = trend.momentum != null ? `${trend.momentum > 0 ? '+' : ''}${trend.momentum}%` : undefined;

          return (
            <div key={trend.id || trend.keyword} className="card p-5 hover:border-ink-700 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className={`w-10 h-10 rounded-card flex items-center justify-center flex-shrink-0 ${
                    sentiment === 'positive' ? 'bg-ocean-teal/10' :
                    sentiment === 'negative' ? 'bg-coral/10' : 'bg-amber/10'
                  }`}>
                    <TrendingUp className={`w-5 h-5 ${
                      sentiment === 'positive' ? 'text-ocean-teal' :
                      sentiment === 'negative' ? 'text-coral' : 'text-amber'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-ink-800 mb-1">{trend.keyword}</h3>
                    <div className="flex items-center gap-4 text-xs text-ink-400">
                      {volume && <span className="font-mono">{volume} searches</span>}
                      {volume && <span>•</span>}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(trend.observedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                {change && (
                  <div className="text-right flex-shrink-0">
                    <p className={`text-sm font-mono font-semibold ${
                      sentiment === 'positive' ? 'text-ocean-teal' :
                      sentiment === 'negative' ? 'text-coral' : 'text-amber'
                    }`}>
                      {change}
                    </p>
                    <p className="text-xs text-ink-400 mt-0.5">growth</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
