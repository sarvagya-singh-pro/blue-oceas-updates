import * as React from 'react';
import { cn } from '@/lib/utils';

interface PanelProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  noPadding?: boolean;
}

const Panel = React.forwardRef<HTMLDivElement, PanelProps>(
  ({ className, title, description, action, noPadding = false, children, ...props }, ref) => (
    <div ref={ref} className={cn('rounded-card border border-ink-200 bg-paper', className)} {...props}>
      {(title || description || action) && (
        <div className="flex items-start justify-between px-6 py-4 border-b border-ink-200">
          <div>
            {title && <h3 className="font-sans font-semibold text-sm text-ink-800">{title}</h3>}
            {description && <p className="mt-0.5 text-xs text-ink-400">{description}</p>}
          </div>
          {action && <div className="ml-4 flex-shrink-0">{action}</div>}
        </div>
      )}
      <div className={cn(!noPadding && 'p-6')}>{children}</div>
    </div>
  )
);
Panel.displayName = 'Panel';
export { Panel };
