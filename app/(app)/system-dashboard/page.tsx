import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';

import PipelinePerformanceMonitor from '@/components/dashboard/pipeline-performance-monitor';
import PerformanceCards from '@/components/dashboard/performance-cards';
import CostBenefitAnalysis from '@/components/dashboard/cost-benefit-analysis';

export default async function SystemDashboardPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">System Dashboard</h2>
        <p className="text-sm text-ink-500 mt-1">Phase 5 Pipeline Performance Metrics</p>
      </div>

      {/* GPU vs CPU Performance Cards */}
      <PerformanceCards />

      {/* Detailed Performance Metrics */}
      <div className="card p-6">
        <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">Pipeline Stage Performance</h3>
        <PipelinePerformanceMonitor />
      </div>

      {/* Cost-Benefit Analysis */}
      <CostBenefitAnalysis />
    </div>
  );
}
