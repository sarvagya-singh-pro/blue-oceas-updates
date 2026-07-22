'use client';

import { usePipelineHealth, useTriggerPipelineRun } from '@/hooks/queries/use-pipeline-health';
import { cn } from '@/lib/utils';
import { RefreshCw, AlertCircle, CheckCircle, Clock, XCircle, Play } from 'lucide-react';

const SOURCE_LABELS: Record<string, string> = {
  'google-trends': 'Google Trends',
  'news-rss': 'News RSS',
  'github': 'GitHub',
  'reddit': 'Reddit',
  'gdelt': 'GDELT',
  'sec-edgar': 'SEC EDGAR',
  'product-hunt': 'Product Hunt',
  'patents': 'Patents',
};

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

export default function DataSourcesMonitor() {
  const { data: health, isLoading, isError } = usePipelineHealth();
  const triggerRun = useTriggerPipelineRun();

  if (isLoading) {
    return (
      <div className="card p-6">
        <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">Data Sources</h3>
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 bg-ink-50 rounded-card animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !health) {
    return (
      <div className="card p-6">
        <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">Data Sources</h3>
        <p className="text-sm text-coral">Failed to load pipeline health.</p>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-sans font-semibold text-sm text-ink-800">Data Sources</h3>
        <span
          className={cn(
            'text-xs font-mono px-2 py-0.5 rounded-full',
            health.overallStatus === 'healthy' && 'bg-ocean-teal/10 text-ocean-teal',
            health.overallStatus === 'degraded' && 'bg-amber/10 text-amber',
            health.overallStatus === 'incomplete' && 'bg-ink-100 text-ink-500',
          )}
        >
          {health.overallStatus}
        </span>
      </div>

      <div className="space-y-2">
        {health.sources.map((source: any) => {
          const config = STATUS_CONFIG[source.status] ?? STATUS_CONFIG.never_run;
          const Icon = config.icon;
          const isTriggering = triggerRun.isPending && triggerRun.variables === source.source;

          return (
            <div
              key={source.source}
              className="flex items-center justify-between p-3 rounded-card hover:bg-ink-50 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={cn('w-8 h-8 rounded-card flex items-center justify-center flex-shrink-0', config.bg)}>
                  <Icon className={cn('w-4 h-4', config.color)} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink-800 truncate">
                    {SOURCE_LABELS[source.source] ?? source.source}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-ink-400">
                    <span>{formatRelativeTime(source.lastRunTime)}</span>
                    <span>•</span>
                    <span>{source.recordsProcessed} processed</span>
                    {source.recordsRejected > 0 && (
                      <>
                        <span>•</span>
                        <span className="text-coral">{source.recordsRejected} rejected</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={cn(
                  'text-xs font-mono px-1.5 py-0.5 rounded',
                  source.schedule === 'hourly' ? 'bg-periwinkle/10 text-periwinkle' : 'bg-ink-100 text-ink-500',
                )}>
                  {source.schedule}
                </span>
                <button
                  onClick={() => triggerRun.mutate(source.source)}
                  disabled={isTriggering}
                  className="p-1.5 rounded-card text-ink-400 hover:text-periwinkle hover:bg-periwinkle/10 opacity-0 group-hover:opacity-100 transition-all disabled:opacity-50"
                  title={`Trigger ${SOURCE_LABELS[source.source]} pipeline`}
                >
                  <Play className={cn('w-3.5 h-3.5', isTriggering && 'animate-spin')} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}