import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, leftIcon, rightIcon, type, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-ink-700">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">{leftIcon}</div>
          )}
          <input
            type={type}
            id={inputId}
            className={cn(
              'flex h-10 w-full rounded-card border border-ink-300 bg-paper px-3 py-2 text-sm font-sans text-ink-900',
              'placeholder:text-ink-400',
              'focus:outline-none focus:ring-2 focus:ring-periwinkle/40 focus:border-periwinkle',
              'disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-100',
              leftIcon && 'pl-9',
              rightIcon && 'pr-9',
              error && 'border-coral focus:ring-coral/40 focus:border-coral',
              className
            )}
            ref={ref}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400">{rightIcon}</div>
          )}
        </div>
        {error && (
          <p id={`${inputId}-error`} className="text-xs text-coral" role="alert">{error}</p>
        )}
        {hint && !error && (
          <p id={`${inputId}-hint`} className="text-xs text-ink-400">{hint}</p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';
export { Input };
