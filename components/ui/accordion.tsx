'use client';
import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AccordionItem { value: string; trigger: React.ReactNode; content: React.ReactNode; }
interface AccordionProps { items: AccordionItem[]; type?: 'single' | 'multiple'; className?: string; defaultValue?: string | string[]; }

export function Accordion({ items, type = 'single', className, defaultValue }: AccordionProps) {
  const [openValues, setOpenValues] = React.useState<string[]>(() => {
    if (!defaultValue) return [];
    return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
  });

  const toggle = (value: string) => {
    if (type === 'single') {
      setOpenValues((prev) => (prev.includes(value) ? [] : [value]));
    } else {
      setOpenValues((prev) => prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]);
    }
  };

  return (
    <div className={cn('divide-y divide-ink-200 border border-ink-200 rounded-card overflow-hidden', className)}>
      {items.map((item) => {
        const isOpen = openValues.includes(item.value);
        return (
          <div key={item.value}>
            <button
              onClick={() => toggle(item.value)}
              aria-expanded={isOpen}
              aria-controls={`accordion-${item.value}`}
              id={`accordion-trigger-${item.value}`}
              className="flex w-full items-center justify-between px-4 py-4 text-sm font-medium text-ink-800 hover:bg-ink-50 transition-colors text-left"
            >
              <span className="flex-1">{item.trigger}</span>
              <ChevronDown className={cn('ml-2 h-4 w-4 text-ink-400 flex-shrink-0 transition-transform motion-safe:duration-200', isOpen && 'rotate-180')} />
            </button>
            <div
              id={`accordion-${item.value}`}
              role="region"
              aria-labelledby={`accordion-trigger-${item.value}`}
              className={cn('overflow-hidden transition-all motion-safe:duration-200', isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0')}
            >
              <div className="px-4 pb-4 text-sm text-ink-600">{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
