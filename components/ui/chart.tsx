'use client';
import * as React from 'react';
import { cn } from '@/lib/utils';

// Strictly design-system colors — no ad-hoc values
export const CHART_COLORS = {
  primary: '#6C72D6',   // periwinkle (brand)
  success: '#2FBFA6',   // ocean-teal
  danger: '#E8654A',    // coral
  warning: '#E0A83E',   // amber
  neutral: '#9AA0A6',   // ink-400
} as const;

export const CHART_PALETTE = Object.values(CHART_COLORS);

interface ChartWrapperProps {
  title?: string;
  description?: string;
  loading?: boolean;
  empty?: boolean;
  emptyMessage?: string;
  height?: number;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function ChartWrapper({
  title,
  description,
  loading,
  empty,
  emptyMessage = 'No data available yet.',
  height = 240,
  action,
  className,
  children,
}: ChartWrapperProps) {
  return (
    <div className={cn('rounded-card border border-ink-200 bg-paper p-6', className)}>
      {(title || description || action) && (
        <div className="flex items-start justify-between mb-4">
          <div>
            {title && <h3 className="font-sans font-semibold text-sm text-ink-800">{title}</h3>}
            {description && <p className="mt-0.5 text-xs text-ink-400">{description}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div style={{ height }} className="relative w-full">
        {loading ? (
          // Layout-matched skeleton — not a spinner
          <div className="absolute inset-0 rounded-card bg-ink-100 animate-pulse" />
        ) : empty ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <p className="text-xs text-ink-400 font-mono">{emptyMessage}</p>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
