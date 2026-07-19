'use client';

export default function CostBenefitAnalysis() {
  return (
    <div className="card p-6">
      <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">Cost-Benefit Analysis</h3>
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-ink-50 rounded-card">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-ocean-teal"></div>
            <span className="text-sm text-ink-700">Time Saved per Day (8 runs)</span>
          </div>
          <span className="mono-stat text-sm text-ocean-teal">~24 minutes</span>
        </div>
        <div className="flex items-center justify-between p-3 bg-ink-50 rounded-card">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-periwinkle"></div>
            <span className="text-sm text-ink-700">Additional GPU Cost per Day</span>
          </div>
          <span className="mono-stat text-sm text-ink-700">$2.00</span>
        </div>
        <div className="flex items-center justify-between p-3 bg-ink-50 rounded-card">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-amber"></div>
            <span className="text-sm text-ink-700">Break-even Threshold</span>
          </div>
          <span className="mono-stat text-sm text-amber">~5 min/hr saved</span>
        </div>
      </div>
    </div>
  );
}