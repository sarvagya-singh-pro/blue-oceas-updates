import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { FlaskConical, GitBranch, DollarSign, Users } from 'lucide-react';

const SCENARIOS = [
  { id: '1', name: 'Price War Response', impact: '$2.4M', confidence: 87, status: 'modeling' },
  { id: '2', name: 'Market Expansion APAC', impact: '$5.1M', confidence: 72, status: 'modeling' },
  { id: '3', name: 'Product Launch Acceleration', impact: '$3.8M', confidence: 81, status: 'complete' },
  { id: '4', name: 'Competitive Defense', impact: '$1.9M', confidence: 65, status: 'complete' },
];

export default async function StrategySimulatorPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Strategy Simulator</h2>
        <p className="text-sm text-ink-500 mt-1">Model strategic scenarios and forecast outcomes</p>
      </div>

      {/* Controls */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="btn-primary">Run Simulation</button>
            <button className="btn-outline">Reset Parameters</button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-ink-500">Model:</span>
            <span className="mono-stat text-xs px-2 py-1 rounded bg-ink-100 text-ink-700">Monte Carlo v2.4</span>
          </div>
        </div>
      </div>

      {/* Active Scenarios */}
      <div className="card">
        <div className="px-6 pt-5 pb-4 flex items-center justify-between">
          <h3 className="font-sans font-semibold text-sm text-ink-800">Active Scenarios</h3>
          <button className="text-xs text-periwinkle hover:text-periwinkle/80">+ New Scenario</button>
        </div>
        <div className="divide-y divide-ink-800">
          {SCENARIOS.map((scenario) => (
            <div key={scenario.id} className="px-6 py-4 hover:bg-ink-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-card bg-periwinkle/10 flex items-center justify-center flex-shrink-0">
                    <GitBranch className="w-5 h-5 text-periwinkle" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-ink-800 mb-1">{scenario.name}</h4>
                    <div className="flex items-center gap-3 text-xs text-ink-400">
                      <span className={`px-1.5 py-0.5 rounded ${
                        scenario.status === 'complete' ? 'bg-ocean-teal/10 text-ocean-teal' : 'bg-amber/10 text-amber'
                      }`}>
                        {scenario.status}
                      </span>
                      <span>{scenario.confidence}% confidence</span>
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-mono font-semibold text-ocean-teal">{scenario.impact}</p>
                  <p className="text-xs text-ink-400 mt-0.5">projected impact</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}