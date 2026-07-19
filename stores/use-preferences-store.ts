import { createDevtoolsStore } from './store-utils';

export type Theme = 'light' | 'dark' | 'system';

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  competitorAlerts: boolean;
  fundingAlerts: boolean;
  trendAlerts: boolean;
  aiInsights: boolean;
}

interface PreferencesState {
  theme: Theme;
  sidebarCollapsed: boolean;
  notificationPreferences: NotificationPreferences;
  setTheme: (theme: Theme) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebarCollapsed: () => void;
  setNotificationPreferences: (prefs: Partial<NotificationPreferences>) => void;
}

const defaultNotificationPreferences: NotificationPreferences = {
  email: true,
  push: true,
  competitorAlerts: true,
  fundingAlerts: true,
  trendAlerts: false,
  aiInsights: true,
};

export const usePreferencesStore = createDevtoolsStore<PreferencesState>(
  'PreferencesStore',
  (set) => ({
    theme: 'light',
    sidebarCollapsed: false,
    notificationPreferences: defaultNotificationPreferences,
    setTheme: (theme) => set({ theme }),
    setSidebarCollapsed: (sidebarCollapsed) =>
      set({ sidebarCollapsed }),
    toggleSidebarCollapsed: () =>
      set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    setNotificationPreferences: (prefs) =>
      set(
        (s) => ({
          notificationPreferences: { ...s.notificationPreferences, ...prefs },
        })
      ),
  })
);
