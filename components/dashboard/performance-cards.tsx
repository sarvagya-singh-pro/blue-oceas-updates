'use client';

import { Zap, Cpu, Activity } from 'lucide-react';

export default function PerformanceCards() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-card bg-periwinkle/10 flex items-center justify-center">
            <Zap className="w-5 h-5 text-periwinkle" />
          </div>
          <div>
            <p className="text-sm font-medium text-ink-700">GPU Accelerated</p>
            <p className="text-xs text-ink-400">RAPIDS/cuDF/cuML</p>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-ink-500">Deduplication</span>
            <span className="mono-stat text-sm text-ocean-teal">2.4x faster</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-ink-500">Entity Resolution</span>
            <span className="mono-stat text-sm text-ocean-teal">3.1x faster</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-ink-500">Feature Engineering</span>
            <span className="mono-stat text-sm text-ocean-teal">2.8x faster</span>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-card bg-amber/10 flex items-center justify-center">
            <Cpu className="w-5 h-5 text-amber" />
          </div>
          <div>
            <p className="text-sm font-medium text-ink-700">CPU Baseline</p>
            <p className="text-xs text-ink-400">Standard Spark</p>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-ink-500">Avg Job Duration</span>
            <span className="mono-stat text-sm text-ink-700">4m 32s</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-ink-500">Records/sec</span>
            <span className="mono-stat text-sm text-ink-700">12.4K</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-ink-500">Cost per Run</span>
            <span className="mono-stat text-sm text-ink-700">$0.42</span>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-card bg-ocean-teal/10 flex items-center justify-center">
            <Activity className="w-5 h-5 text-ocean-teal" />
          </div>
          <div>
            <p className="text-sm font-medium text-ink-700">GPU Performance</p>
            <p className="text-xs text-ink-400">Optimized Runtime</p>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-ink-500">Avg Job Duration</span>
            <span className="mono-stat text-sm text-ocean-teal">1m 29s</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-ink-500">Records/sec</span>
            <span className="mono-stat text-sm text-ocean-teal">34.8K</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-ink-500">Cost per Run</span>
            <span className="mono-stat text-sm text-ocean-teal">$0.67</span>
          </div>
        </div>
      </div>
    </div>
  );
}