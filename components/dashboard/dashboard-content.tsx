'use client';

import { useDashboardWidgets } from '@/hooks/queries/use-dashboard-widgets';
import { useActiveWorkspace } from '@/hooks/queries/use-active-workspace';
import { useDashboardFilterStore } from '@/stores/use-dashboard-filter-store';
import { cn } from '@/lib/utils';
import { Tabs, TabPanel, SkeletonStatCard, SkeletonCard, EmptyState, Badge } from '@/components/ui';
import { BarChart3, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import CollectionStatus from './collection-status';

const DATE_RANGE_TABS = [
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
  { value: '90d', label: '90D' },
  { value: 'ytd', label: 'YTD' },
];

const RISK_VARIANT: Record<string, 'danger' | 'warning' | 'success'> = {
  high: 'danger',
  medium: 'warning',
  low: 'success',
};

export default function DashboardContent() {
  const { data, isLoading, isError, error, refetch } = useDashboardWidgets();
  const { workspace } = useActiveWorkspace();
  const dateRange = useDashboardFilterStore((s) => s.dateRange);
  const setDateRange = useDashboardFilterStore((s) => s.setDateRange);
  const [activeTab, setActiveTab] = useState<'threats' | 'opportunities'>('threats');
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Collection status skeleton */}
        <SkeletonCard rows={2} />
        
        {/* KPI row skeleton — layout matched */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 stagger-children">
          {[...Array(4)].map((_, i) => <SkeletonStatCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <EmptyState
        headline="Dashboard unavailable"
        body={error?.message || "We couldn't load your dashboard data. Check your connection and try again."}
        icon={<BarChart3 className="w-6 h-6" />}
      />
    );
  }

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      // Trigger unified intelligence collection with actual workspace data
      const response = await fetch('/api/intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start-collection',
          companyProfile: {
            id: workspace?.id || 'default',
            name: workspace?.name || 'Unknown Company',
            industry: workspace?.industry || 'Unknown',
            competitors: [],
            keywords: [],
            technologies: [],
          },
          monitoringSettings: {
            categories: ['competitor', 'market', 'funding', 'news'],
            frequency: 'daily',
            alertThresholds: {},
            autoScaling: true,
            adaptiveCollection: true,
          }
        })
      });

      if (response.ok) {
        // Wait a bit for agents to collect data, then refresh dashboard
        setTimeout(() => {
          refetch();
        }, 5000);
      }
    } catch (error) {
      console.error('Refresh failed:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        {/* Intelligence Collection Status */}
        <CollectionStatus 
          companyId={workspace?.id || 'default'}
          onStatusChange={(status) => {
            if (status?.status === 'completed') {
              refetch();
            }
          }}
        />
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          {isRefreshing ? 'Collecting...' : 'Refresh Data'}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          size="sm"
          tabs={DATE_RANGE_TABS}
          value={dateRange}
          onChange={(v) => setDateRange(v as typeof dateRange)}
        />
      </div>

      {/* KPI grid with stagger */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 stagger-children">
        {data.widgets.map((widget: any) => (
          <div key={widget.id} className="card p-4">
            <p className="text-xs text-ink-500 mb-1">{widget.label}</p>
            <p className="font-mono text-2xl font-semibold text-ink-900 tabular-nums">{widget.value}</p>
            {widget.change && (
              <p
                className={cn(
                  'text-xs font-mono mt-1',
                  widget.trend === 'up' && 'text-ocean-teal',
                  widget.trend === 'down' && 'text-coral',
                  widget.trend === 'neutral' && 'text-ink-400'
                )}
              >
                {widget.change}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Threat Score + Opportunities — tabbed on mobile */}
      <div className="card">
        <div className="px-6 pt-5 pb-0 flex items-center justify-between">
          <Tabs
            tabs={[
              { value: 'threats', label: 'Threat Signals', badge: data.threats.length },
              { value: 'opportunities', label: 'Opportunities', badge: data.opportunities.length },
            ]}
            value={activeTab}
            onChange={(v) => setActiveTab(v as typeof activeTab)}
          />
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-ink-500 font-mono">Threat score</span>
            <span className="font-mono text-xl font-semibold text-coral tabular-nums">{data.threatScore}</span>
          </div>
        </div>

        <TabPanel value="threats" activeValue={activeTab} className="px-6 pb-6 pt-2">
          {data.threats.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-ink-400 mb-2">No active threat signals.</p>
              <p className="text-xs text-ink-500">
                Intelligence agents are monitoring for competitive threats and market changes.
              </p>
            </div>
          ) : (
            <div className="space-y-3 stagger-children">
              {data.threats.map((threat: any) => (
                <div key={threat.id} className="flex items-start justify-between text-sm gap-4">
                  <div>
                    <p className="text-ink-700 font-medium">{threat.competitor}</p>
                    <p className="text-xs text-ink-500">{threat.description}</p>
                  </div>
                  <Badge variant={RISK_VARIANT[threat.risk || 'medium'] ?? 'neutral'}>
                    {threat.risk || 'medium'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </TabPanel>

        <TabPanel value="opportunities" activeValue={activeTab} className="px-6 pb-6 pt-2">
          {data.opportunities.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-ink-400 mb-2">No opportunities detected yet.</p>
              <p className="text-xs text-ink-500">
                Market analysis agents are identifying new opportunities from trends and competitive gaps.
              </p>
            </div>
          ) : (
            <div className="space-y-3 stagger-children">
              {data.opportunities.map((opp: any) => (
                <div
                  key={opp.id}
                  className="flex items-center justify-between p-3 bg-ink-50 rounded-card"
                >
                  <div>
                    <p className="text-sm text-ink-700">{opp.headline}</p>
                    <p className="text-xs text-ink-400">{opp.recommendation}</p>
                  </div>
                  <span className="font-mono text-sm font-medium text-ocean-teal tabular-nums">
                    {opp.confidence}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </TabPanel>
      </div>
    </div>
  );
}
