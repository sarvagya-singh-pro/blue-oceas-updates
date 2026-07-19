import * as React from 'react';
import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-card bg-ink-100', className)}
      aria-hidden="true"
      {...props}
    />
  );
}

// Layout-matched skeleton for a KPI stat card
export function SkeletonStatCard({ className }: { className?: string }) {
  return (
    <div className={cn('p-4 rounded-card border border-ink-200 bg-paper space-y-2', className)}>
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-7 w-28" />
      <Skeleton className="h-2.5 w-16" />
    </div>
  );
}

// Layout-matched skeleton for a list row (avatar + two lines + badge)
export function SkeletonRow({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-3 py-3', className)}>
      <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-3/5" />
        <Skeleton className="h-2.5 w-2/5" />
      </div>
      <Skeleton className="h-5 w-14" />
    </div>
  );
}

// Full card skeleton with a header block + N rows
export function SkeletonCard({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn('p-6 rounded-card border border-ink-200 bg-paper space-y-4', className)}>
      <div className="space-y-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-64" />
      </div>
      <div className="space-y-2 pt-2">
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonRow key={i} className="border-b border-ink-100 last:border-0" />
        ))}
      </div>
    </div>
  );
}
