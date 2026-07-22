'use client';

import Sidebar from '@/components/layout/sidebar';
import AppHeader from '@/components/layout/app-header';
import { ToastProvider } from '@/components/ui/toast';
import { usePreferencesStore } from '@/stores/use-preferences-store';
import { cn } from '@/lib/utils';
import { useActiveWorkspace } from '@/hooks/queries/use-active-workspace';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const sidebarCollapsed = usePreferencesStore((s) => s.sidebarCollapsed);
  
  // Fetch active workspace globally so it restores on page refresh
  useActiveWorkspace();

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
