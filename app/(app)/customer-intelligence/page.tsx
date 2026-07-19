import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { UserCheck, Target, TrendingUp, ShieldAlert } from 'lucide-react';

const CUSTOMER_SEGMENTS = [
  { id: '1', segment: 'Enterprise', count: 1247, value: '$45.2K', growth: '+18%' },
  { id: '2', segment: 'Mid-Market', count: 3420, value: '$12.8K', growth: '+24%' },
  { id: '3', segment: 'SMB', count: 8934, value: '$3.2K', growth: '+45%' },
];

const INSIGHTS = [
  { id: '1', type: 'expansion', headline: '12 enterprise accounts ready for upsell', confidence: 89 },
  { id: '2', type: 'retention', headline: 'Churn risk detected in 8 accounts', confidence: 76 },
  { id: '3', type: 'acquisition', headline: 'High-intent prospects identified: 34 leads', confidence: 82 },
];

export default async function CustomerIntelligencePage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Customer Intelligence</h2>
        <p className="text-sm text-ink-500 mt-1">Customer segmentation, lifecycle analysis, and predictive insights</p>
      </div>

      {/* Segment KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {CUSTOMER_SEGMENTS.map((segment) => (
          <div key={segment.id} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-card bg-periwinkle/10 flex items-center justify-center">
                <UserCheck className="w-5 h-5 text-periwinkle" />
              </div>
              <span className={`text-xs font-mono px-2 py-1 rounded ${
                segment.growth.startsWith('+') ? 'bg-ocean-teal/10 text-ocean-teal' : 'bg-coral/10 text-coral'
              }`}>
                {segment.growth}
              </span>
            </div>
            <h3 className="text-sm font-medium text-ink-800 mb-1">{segment.segment}</h3>
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs text-ink-500">Customers</span>
                <span className="mono-stat text-sm text-ink-700">{segment.count.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-ink-500">Avg Value</span>
                <span className="mono-stat text-sm text-ink-700">{segment.value}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* AI Insights */}
      <div className="card">
        <div className="px-6 pt-5 pb-4">
          <h3 className="font-sans font-semibold text-sm text-ink-800">AI-Generated Insights</h3>
        </div>
        <div className="divide-y divide-ink-800">
          {INSIGHTS.map((insight) => (
            <div key={insight.id} className="px-6 py-4 hover:bg-ink-50 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className={`w-10 h-10 rounded-card flex items-center justify-center flex-shrink-0 ${
                    insight.type === 'expansion' ? 'bg-ocean-teal/10' :
                    insight.type === 'retention' ? 'bg-coral/10' : 'bg-periwinkle/10'
                  }`}>
                    {insight.type === 'expansion' && <TrendingUp className="w-5 h-5 text-ocean-teal" />}
                    {insight.type === 'retention' && <ShieldAlert className="w-5 h-5 text-coral" />}
                    {insight.type === 'acquisition' && <Target className="w-5 h-5 text-periwinkle" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-ink-800 mb-1">{insight.headline}</h4>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-ink-400 capitalize">{insight.type}</span>
                      <span className="text-xs text-ink-400">•</span>
                      <span className="text-xs font-mono text-ocean-teal">{insight.confidence}% confidence</span>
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