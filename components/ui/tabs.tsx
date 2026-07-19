'use client';
import * as React from 'react';
import { cn } from '@/lib/utils';

interface Tab { value: string; label: string; badge?: string | number; }
interface TabsProps { tabs: Tab[]; value: string; onChange: (value: string) => void; className?: string; size?: 'sm' | 'md'; }

export function Tabs({ tabs, value, onChange, className, size = 'md' }: TabsProps) {
  return (
    <div role="tablist" className={cn('flex items-center gap-0.5 border-b border-ink-200', className)}>
      {tabs.map((tab) => {
        const isActive = tab.value === value;
        return (
          <button
            key={tab.value}
            role="tab"
            aria-selected={isActive}
            id={`tab-${tab.value}`}
            aria-controls={`tabpanel-${tab.value}`}
            onClick={() => onChange(tab.value)}
            className={cn(
              'relative inline-flex items-center gap-1.5 font-sans font-medium transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-periwinkle rounded-t-card',
              size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm',
              isActive
                ? 'text-periwinkle after:absolute after:bottom-[-1px] after:left-0 after:right-0 after:h-[2px] after:bg-periwinkle after:rounded-full'
                : 'text-ink-500 hover:text-ink-700'
            )}
          >
            {tab.label}
            {tab.badge !== undefined && (
              <span className={cn('font-mono text-xs px-1.5 py-0.5 rounded', isActive ? 'bg-periwinkle/10 text-periwinkle' : 'bg-ink-100 text-ink-500')}>
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface TabPanelProps { value: string; activeValue: string; children: React.ReactNode; className?: string; }
export function TabPanel({ value, activeValue, children, className }: TabPanelProps) {
  if (value !== activeValue) return null;
  return (
    <div role="tabpanel" id={`tabpanel-${value}`} aria-labelledby={`tab-${value}`} className={cn('pt-4', className)}>
      {children}
    </div>
  );
}
