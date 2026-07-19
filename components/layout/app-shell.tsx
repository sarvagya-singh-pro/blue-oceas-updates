'use client';

import Sidebar from '@/components/layout/sidebar';
import AppHeader from '@/components/layout/app-header';
import { ToastProvider } from '@/components/ui/toast';
import { usePreferencesStore } from '@/stores/use-preferences-store';
import { cn } from '@/lib/utils';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const sidebarCollapsed = usePreferencesStore((s) => s.sidebarCollapsed);

  return (
    <ToastProvider>
      <div className="min-h-screen bg-ink-50">
        <Sidebar />
        <div
          className={cn(
            'transition-all duration-200',
            sidebarCollapsed ? 'ml-[72px]' : 'ml-[240px]'
          )}
        >
          <AppHeader />
          <main className="p-6">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
