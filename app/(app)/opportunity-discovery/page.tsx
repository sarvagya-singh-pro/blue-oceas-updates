import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Briefcase, TrendingUp, Target } from 'lucide-react';

const OPPORTUNITIES = [
  { id: '1', headline: 'Market gap in SMB segment', confidence: 92, recommendation: 'Launch targeted SMB pricing tier', category: 'market' },
  { id: '2', headline: 'Competitor pricing weakness detected', confidence: 87, recommendation: 'Adjust enterprise pricing to undercut', category: 'pricing' },
  { id: '3', headline: 'Emerging technology adoption trend', confidence: 78, recommendation: 'Integrate AI-powered analytics features', category: 'technology' },
  { id: '4', headline: 'Untapped geographic market', confidence: 71, recommendation: 'Expand to APAC region with localized offering', category: 'expansion' },
];

export default async function OpportunityDiscoveryPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Opportunity Discovery</h2>
        <p className="text-sm text-ink-500 mt-1">AI-identified growth opportunities and strategic gaps</p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-4">
          <p className="text-xs text-ink-500 mb-1">Active Opportunities</p>
          <p className="font-mono text-2xl font-semibold text-ink-900 tabular-nums">{OPPORTUNITIES.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-ink-500 mb-1">Avg Confidence</p>
          <p className="font-mono text-2xl font-semibold text-ocean-teal tabular-nums">82%</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-ink-500 mb-1">Potential Revenue Impact</p>
          <p className="font-mono text-2xl font-semibold text-ink-900 tabular-nums">$2.4M</p>
        </div>
      </div>

      {/* Opportunities List */}
      <div className="card">
        <div className="px-6 pt-5 pb-4">
          <h3 className="font-sans font-semibold text-sm text-ink-800">Identified Opportunities</h3>
        </div>
        <div className="divide-y divide-ink-800">
          {OPPORTUNITIES.map((opp) => (
            <div key={opp.id} className="px-6 py-4 hover:bg-ink-50 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-10 h-10 rounded-card bg-ocean-teal/10 flex items-center justify-center flex-shrink-0">
                    <Target className="w-5 h-5 text-ocean-teal" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-ink-800 mb-1">{opp.headline}</h4>
                    <p className="text-xs text-ink-500 mb-2">{opp.recommendation}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-ink-100 text-ink-600 capitalize">
                        {opp.category}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-mono font-semibold text-ocean-teal">{opp.confidence}%</p>
                  <p className="text-xs text-ink-400 mt-0.5">confidence</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}