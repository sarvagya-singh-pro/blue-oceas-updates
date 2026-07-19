import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Fish, TrendingUp, DollarSign, Users } from 'lucide-react';

export default async function FundingIntelligencePage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  let events: any[] = [];
  try {
    const base = process.env.NEXT_PUBLIC_APP_URL || '';
    const res = await fetch(`${base}/api/data/funding-events?limit=20`, { next: { revalidate: 60 } });
    if (res.ok) {
      const json = await res.json();
      events = json.data || [];
    }
  } catch (e) {
    console.warn('Failed to load funding events:', e);
  }

  const totalCapital = events.reduce((sum, ev) => sum + (Number(ev.amountUsd) || 0), 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Funding Intelligence</h2>
        <p className="text-sm text-ink-500 mt-1">Track competitor funding rounds and investor relationships</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-xs text-ink-500 mb-1">Total Tracked</p>
          <p className="font-mono text-2xl font-semibold text-ink-900 tabular-nums">{events.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-ink-500 mb-1">Total Capital</p>
          <p className="font-mono text-2xl font-semibold text-ocean-teal tabular-nums">${(totalCapital / 1_000_000).toFixed(1)}M</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-ink-500 mb-1">Avg Round Size</p>
          <p className="font-mono text-2xl font-semibold text-ink-900 tabular-nums">
            {events.length ? `$${(totalCapital / events.length / 1_000_000).toFixed(1)}M` : '$0M'}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-ink-500 mb-1">This Quarter</p>
          <p className="font-mono text-2xl font-semibold text-amber tabular-nums">
            {events.filter((ev) => {
              const d = new Date(ev.announcedAt);
              const now = new Date();
              const qStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
              return d >= qStart;
            }).length || '+'}
          </p>
        </div>
      </div>

      {/* Funding Events List */}
      <div className="card">
        <div className="px-6 pt-5 pb-4">
          <h3 className="font-sans font-semibold text-sm text-ink-800">Recent Funding Rounds</h3>
        </div>
        <div className="divide-y divide-ink-800">
          {events.length === 0 && <p className="px-6 py-4 text-sm text-ink-500">No funding events available yet.</p>}
          {events.map((event) => (
            <div key={event.id} className="px-6 py-4 hover:bg-ink-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-card bg-ocean-teal/10 flex items-center justify-center flex-shrink-0">
                    <Fish className="w-5 h-5 text-ocean-teal" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-ink-800 mb-1 truncate">{event.companyName}</h4>
                    <div className="flex items-center gap-3 text-xs text-ink-400">
                      <span className="font-mono">{event.roundType || 'N/A'}</span>
                      <span>•</span>
                      <span>{event.investors ? JSON.stringify(event.investors).slice(0, 40) : '—'}</span>
                      <span>•</span>
                      <span>{event.announcedAt ? new Date(event.announcedAt).toLocaleDateString() : ''}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-mono font-semibold text-ocean-teal">
                    {event.amountUsd ? `$${Number(event.amountUsd).toLocaleString()}` : '—'}
                  </p>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    Number(event.amountUsd) > 0 ? 'bg-ocean-teal/10 text-ocean-teal' : 'bg-amber/10 text-amber'
                  }`}>
                    {Number(event.amountUsd) > 0 ? 'positive' : 'neutral'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
