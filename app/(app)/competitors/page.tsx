import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Users, TrendingUp, Search } from 'lucide-react';

export default async function CompetitorsPage() {
  const { userId } = await auth();
  if (!userId) redirect('/login');

   let competitors: any[] = [];
   try {
     const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
     const res = await fetch(`${baseUrl}/api/data/competitors?limit=20`, { 
       next: { revalidate: 60 },
       cache: 'no-store',
     });
     if (res.ok) {
       const json = await res.json();
       competitors = json.data || [];
     }
   } catch (e) {
     console.warn('Failed to load competitors:', e);
   }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Competitors</h2>
        <p className="text-sm text-ink-500 mt-1">Track and analyze competitive landscape</p>
      </div>

      {/* Search & Actions */}
      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
          <input
            type="text"
            placeholder="Search competitors..."
            className="w-full pl-9 pr-4 py-2 bg-ink-900 border border-ink-800 rounded-card text-sm text-ink-800 placeholder:text-ink-400 focus:outline-none focus:border-periwinkle"
          />
        </div>
      </div>

      {/* Competitors Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 stagger-children">
        {competitors.length === 0 && <p className="text-sm text-ink-500">No competitors available yet.</p>}
        {competitors.map((c) => (
          <div key={c.id} className="card p-5 hover:border-ink-700 transition-colors cursor-pointer">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-card bg-ink-800 flex items-center justify-center">
                  <Users className="w-5 h-5 text-ink-400" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-ink-800">{c.name}</h3>
                  <p className="text-xs text-ink-400">{c.domain}</p>
                </div>
              </div>
              <span className={`text-xs font-mono px-2 py-1 rounded ${
                (c.threatScore || 0) >= 80 ? 'bg-coral/10 text-coral' :
                (c.threatScore || 0) >= 60 ? 'bg-amber/10 text-amber' : 'bg-ink-100 text-ink-500'
              }`}>
                {c.threatScore} threat
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-ocean-teal" />
                <span className="text-ink-600">{c.growth || 0}% growth</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
