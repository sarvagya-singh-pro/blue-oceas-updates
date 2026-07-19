'use client';

import { Briefcase, Bookmark, Eye, Plus, X } from 'lucide-react';
import { useWatchlists, useAddToWatchlist, useRemoveFromWatchlist } from '@/hooks/queries/use-watchlists';
import { useWorkspaceStore } from '@/stores/use-workspace-store';

export default function CompanyWorkspaceContent() {
  const activeWorkspace = useWorkspaceStore((s) => s.activeWorkspace);
  const { data: watchlists, isLoading } = useWatchlists();
  const addToWatchlist = useAddToWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();

  const kpis = activeWorkspace
    ? [
        { label: 'Revenue', value: activeWorkspace.revenue },
        { label: 'Growth', value: activeWorkspace.growth },
        { label: 'Customers', value: activeWorkspace.customers },
        { label: 'Team', value: activeWorkspace.teamSize },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 bg-periwinkle rounded-card flex items-center justify-center">
            <Briefcase className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="font-sans text-xl font-semibold text-ink-900">
              {activeWorkspace?.name ?? 'Workspace'}
            </h2>
            <p className="text-sm text-ink-500">
              {activeWorkspace?.industry} • {activeWorkspace?.stage}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="p-3 bg-ink-50 rounded-card">
              <p className="text-xs text-ink-500 mb-1">{kpi.label}</p>
              <p className="mono-stat text-lg font-semibold text-ink-900">{kpi.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">Strategy Notes</h3>
          <div className="space-y-3">
            <div className="p-3 bg-ink-50 rounded-card">
              <p className="text-sm text-ink-700">
                Focus on EU market expansion in Q3. Compliance features are the differentiator.
              </p>
              <span className="text-xs font-mono text-ink-400 mt-1 block">Jul 15, 2026</span>
            </div>
            <div className="p-3 bg-ink-50 rounded-card">
              <p className="text-sm text-ink-700">
                Monitor Nautilus pricing response. Prepare counter-offer for enterprise deals.
              </p>
              <span className="text-xs font-mono text-ink-400 mt-1 block">Jul 12, 2026</span>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">Saved Opportunities</h3>
          <div className="space-y-3">
            {[
              { title: 'EU compliance tooling gap', confidence: 87, saved: 'Jul 14' },
              { title: 'Healthcare vertical bundle', confidence: 74, saved: 'Jul 10' },
              { title: 'Edge inference partnership', confidence: 92, saved: 'Jul 5' },
            ].map((opp) => (
              <div
                key={opp.title}
                className="flex items-center justify-between p-3 bg-ink-50 rounded-card hover:bg-ink-100 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-periwinkle" />
                  <span className="text-sm text-ink-700">{opp.title}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-ocean-teal">{opp.confidence}%</span>
                  <span className="text-xs font-mono text-ink-400">{opp.saved}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">Watchlists</h3>
        {isLoading ? (
          <p className="text-sm text-ink-400">Loading watchlists...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {watchlists?.map((list) => (
              <div
                key={list.id}
                className="p-4 border border-ink-200 rounded-card hover:border-periwinkle/30 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <Eye className="w-4 h-4 text-ink-400" />
                  <span className="text-xs font-mono text-ink-400">{list.count}</span>
                </div>
                <p className="text-sm font-medium text-ink-800">{list.name}</p>
                <p className="text-xs text-ink-400 mt-1 mb-3">{list.change}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      addToWatchlist.mutate({
                        watchlistId: list.id,
                        competitorId: 'comp-1',
                      })
                    }
                    disabled={addToWatchlist.isPending}
                    className="flex items-center gap-1 text-xs text-periwinkle hover:underline disabled:opacity-50"
                  >
                    <Plus className="w-3 h-3" /> Add
                  </button>
                  {list.competitorIds.length > 0 && (
                    <button
                      onClick={() =>
                        removeFromWatchlist.mutate({
                          watchlistId: list.id,
                          competitorId: list.competitorIds[0],
                        })
                      }
                      disabled={removeFromWatchlist.isPending}
                      className="flex items-center gap-1 text-xs text-ink-400 hover:text-coral disabled:opacity-50"
                    >
                      <X className="w-3 h-3" /> Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
