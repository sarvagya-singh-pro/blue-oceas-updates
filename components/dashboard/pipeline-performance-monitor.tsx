'use client';

import { usePipelineHealth } from '@/hooks/queries/use-pipeline-health';
import { cn } from '@/lib/utils';
import { CheckCircle, AlertCircle, XCircle, Clock, Activity } from 'lucide-react';

const STATUS_CONFIG: Record<string, { icon: typeof CheckCircle; color: string; bg: string }> = {
  healthy: { icon: CheckCircle, color: 'text-ocean-teal', bg: 'bg-ocean-teal/10' },
  degraded: { icon: AlertCircle, color: 'text-amber', bg: 'bg-amber/10' },
  failed: { icon: XCircle, color: 'text-coral', bg: 'bg-coral/10' },
  never_run: { icon: Clock, color: 'text-ink-400', bg: 'bg-ink-100' },
};

function formatRelativeTime(date: Date | null): string {
  if (!date) return 'Never';
  const diffMs = Date.now() - date.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return `${Math.floor(diffMs / (1000 * 60))}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function PipelinePerformanceMonitor() {
  const { data: health, isLoading, isError } = usePipelineHealth();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-16 bg-ink-50 rounded-card animate-pulse" />
        ))}
      </div>
    );
  }

  if (isError || !health) {
    return (
      <p className="text-sm text-coral">Failed to load pipeline performance data.</p>
    );
  }

  return (
    <div className="space-y-3">
      {health.sources.map((source: any) => {
        const config = STATUS_CONFIG[source.status] ?? STATUS_CONFIG.never_run;
        const Icon = config.icon;

        return (
          <div
            key={source.source}
            className="flex items-center justify-between p-4 bg-ink-50 rounded-card hover:bg-ink-100 transition-colors"
          >
            <div className="flex items-center gap-4 flex-1">
              <div className={cn('w-10 h-10 rounded-card flex items-center justify-center flex-shrink-0', config.bg)}>
                <Icon className={cn('w-5 h-5', config.color)} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium text-ink-800">{source.source}</p>
                  <span className={cn(
                    'text-xs font-mono px-2 py-0.5 rounded-full',
                    source.status === 'healthy' && 'bg-ocean-teal/10 text-ocean-teal',
                    source.status === 'degraded' && 'bg-amber/10 text-amber',
                    source.status === 'failed' && 'bg-coral/10 text-coral',
                    source.status === 'never_run' && 'bg-ink-100 text-ink-500',
                  )}>
                    {source.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-ink-500">
                  <span>Last run: {formatRelativeTime(source.lastRunTime ? new Date(source.lastRunTime) : null)}</span>
                  <span>•</span>
                  <span>{source.recordsProcessed.toLocaleString()} processed</span>
                  {source.recordsRejected > 0 && (
                    <>
                      <span>•</span>
                      <span className="text-coral">{source.recordsRejected.toLocaleString()} rejected</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs text-ink-500 mb-0.5">Schedule</p>
                <span className={cn(
                  'text-xs font-mono px-2 py-1 rounded',
                  source.schedule === 'hourly' ? 'bg-periwinkle/10 text-periwinkle' : 'bg-ink-200 text-ink-600',
                )}>
                  {source.schedule}
                </span>
              </div>
              <div className="text-right">
                <p className="text-xs text-ink-500 mb-0.5">Throughput</p>
                <p className="mono-stat text-sm text-ink-700">
                  {source.recordsProcessed > 0 ? `${(source.recordsProcessed / 60).toFixed(1)}K/min` : '—'}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}