import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

/**
 * Button component with unified design system implementation
 * 
 * Features:
 * - Size variants: small, medium, large
 * - State variants: disabled, loading, active
 * - Intent variants: primary, secondary, danger
 * - Design token compliant styling
 * - Comprehensive TypeScript interfaces
 * 
 * Validates: Requirements 1.2, 1.4, 1.5
 */

export const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-card text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-periwinkle text-white hover:bg-periwinkle/90',
        secondary: 'bg-transparent border border-ink-300 text-ink-700 hover:bg-ink-100',
        danger: 'bg-coral text-white hover:bg-coral/90',
        ghost: 'bg-transparent text-ink-700 hover:bg-ink-100 hover:text-ink-900',
        outline: 'border border-ink-300 bg-transparent text-ink-700 hover:bg-ink-100 hover:text-ink-900',
      },
      size: {
        xs: 'h-6 px-2 text-xs',
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 py-2',
        lg: 'h-12 px-6 py-3',
        xl: 'h-14 px-8 py-4 text-base',
      },
      state: {
        default: '',
        loading: 'cursor-wait',
        active: 'ring-2 ring-periwinkle ring-offset-2',
      },
    },
    compoundVariants: [
      {
        variant: 'primary',
        state: 'loading',
        class: 'bg-periwinkle/70',
      },
      {
        variant: 'secondary',
        state: 'loading',
        class: 'bg-ink-100',
      },
      {
        variant: 'danger',
        state: 'loading',
        class: 'bg-coral/70',
      },
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      state: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /**
   * Loading state - shows spinner and disables button
   */
  loading?: boolean;
  /**
   * Loading text to show when button is in loading state
   */
  loadingText?: string;
  /**
   * Icon to display before button text
   */
  leftIcon?: React.ReactNode;
  /**
   * Icon to display after button text
   */
  rightIcon?: React.ReactNode;
  /**
   * Custom CSS class names for button
   */
  className?: string;
  /**
   * Button content
   */
  children?: React.ReactNode;
  /**
   * Optional prop to force active state styling
   */
  isActive?: boolean;
}

/**
 * Unified Button component for Blue Ocean design system
 * 
 * @example
 * ```tsx
 * <Button variant="primary" size="md">Click me</Button>
 * <Button variant="secondary" size="sm" loading>Loading...</Button>
 * <Button variant="danger" size="lg" disabled>Delete</Button>
 * ```
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant, 
    size, 
    state,
    loading = false,
    loadingText,
    leftIcon,
    rightIcon,
    children,
    disabled,
    isActive,
    ...props 
  }, ref) => {
    // Determine current state based on props
    const currentState = React.useMemo(() => {
      if (loading) return 'loading';
      if (isActive) return 'active';
      return state || 'default';
    }, [loading, isActive, state]);

    // Determine if button should be disabled
    const isDisabled = disabled || loading;

    return (
      <button
        className={cn(
          buttonVariants({ variant, size, state: currentState }),
          className
        )}
        ref={ref}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        aria-busy={loading}
        {...props}
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {loadingText || children}
          </>
        ) : (
          <>
            {leftIcon && <span className="mr-2">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="ml-2">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };