import * as React from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  headline: string;
  body?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export function EmptyState({ headline, body, action, icon, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-center text-center py-16 px-8 rounded-card border border-ink-200 overflow-hidden',
        className
      )}
    >
      {/* Depth-line motif background — from design spec */}
      <div aria-hidden="true" className="absolute inset-0 depth-lines opacity-30" />
      <div className="relative z-10 max-w-sm">
        {icon && (
          <div className="mx-auto mb-5 w-12 h-12 rounded-full bg-periwinkle/10 flex items-center justify-center text-periwinkle">
            {icon}
          </div>
        )}
        <h3 className="font-display text-2xl font-semibold text-ink-800 mb-2">{headline}</h3>
        {body && <p className="text-sm text-ink-500 mb-6 leading-relaxed">{body}</p>}
        {action && <div>{action}</div>}
      </div>
    </div>
  );
}
