import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { ShieldAlert, AlertTriangle, Zap, Clock } from 'lucide-react';

const THREATS = [
  { id: '1', competitor: 'Nautilus Analytics', risk: 'high', description: 'Aggressive pricing strategy detected', signal: 'Price drop of 12% on enterprise tier', timestamp: '2h ago' },
  { id: '2', competitor: 'DataFlow Corp', risk: 'medium', description: 'New feature launch approaching', signal: 'Beta testing detected in key markets', timestamp: '5h ago' },
  { id: '3', competitor: 'InsightPilot', risk: 'medium', description: 'Talent acquisition from your org', signal: '3 senior engineers joined competitor', timestamp: '1d ago' },
  { id: '4', competitor: 'MetricMinds', risk: 'low', description: 'Marketing campaign increase', signal: 'Social mentions up 45%', timestamp: '2d ago' },
];

export default async function ThreatCenterPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Threat Center</h2>
        <p className="text-sm text-ink-500 mt-1">Real-time competitive threat detection and alerts</p>
      </div>

      {/* Threat Score */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-ink-500 mb-1">Overall Threat Level</p>
            <p className="font-mono text-4xl font-semibold text-coral tabular-nums">HIGH</p>
          </div>
          <div className="w-16 h-16 rounded-full bg-coral/10 flex items-center justify-center">
            <ShieldAlert className="w-8 h-8 text-coral" />
          </div>
        </div>
      </div>

      {/* Active Threats */}
      <div className="card">
        <div className="px-6 pt-5 pb-4 flex items-center justify-between">
          <h3 className="font-sans font-semibold text-sm text-ink-800">Active Threats</h3>
          <span className="text-xs font-mono px-2 py-1 rounded bg-coral/10 text-coral">
            {THREATS.length} monitoring
          </span>
        </div>
        <div className="divide-y divide-ink-800">
          {THREATS.map((threat) => (
            <div key={threat.id} className="px-6 py-4 hover:bg-ink-50 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className={`w-10 h-10 rounded-card flex items-center justify-center flex-shrink-0 ${
                    threat.risk === 'high' ? 'bg-coral/10' :
                    threat.risk === 'medium' ? 'bg-amber/10' : 'bg-ink-100'
                  }`}>
                    <AlertTriangle className={`w-5 h-5 ${
                      threat.risk === 'high' ? 'text-coral' :
                      threat.risk === 'medium' ? 'text-amber' : 'text-ink-500'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-medium text-ink-800">{threat.competitor}</h4>
                      <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                        threat.risk === 'high' ? 'bg-coral/10 text-coral' :
                        threat.risk === 'medium' ? 'bg-amber/10 text-amber' : 'bg-ink-100 text-ink-500'
                      }`}>
                        {threat.risk}
                      </span>
                    </div>
                    <p className="text-sm text-ink-600 mb-1">{threat.description}</p>
                    <p className="text-xs text-ink-400 mb-2">{threat.signal}</p>
                    <div className="flex items-center gap-1 text-xs text-ink-400">
                      <Clock className="w-3 h-3" />
                      {threat.timestamp}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}