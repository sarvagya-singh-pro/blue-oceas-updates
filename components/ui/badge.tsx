import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-card px-2 py-0.5 text-xs font-mono font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'bg-periwinkle/10 text-periwinkle border border-periwinkle/20',
        success: 'bg-ocean-teal/10 text-ocean-teal border border-ocean-teal/20',
        warning: 'bg-amber/10 text-amber border border-amber/20',
        danger: 'bg-coral/10 text-coral border border-coral/20',
        neutral: 'bg-ink-800 text-ink-300 border border-ink-700',
        outline: 'text-ink-500 border border-ink-700',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
