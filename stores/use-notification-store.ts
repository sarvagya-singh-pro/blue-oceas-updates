import { createDevtoolsStore } from './store-utils';

export type NotificationFilter = 'all' | 'unread' | 'competitor' | 'funding' | 'trend' | 'ai';

interface NotificationUIState {
  unreadCount: number;
  isPanelOpen: boolean;
  filter: NotificationFilter;
  setUnreadCount: (count: number) => void;
  decrementUnreadCount: (by?: number) => void;
  clearUnreadCount: () => void;
  setPanelOpen: (open: boolean) => void;
  togglePanel: () => void;
  setFilter: (filter: NotificationFilter) => void;
  resetForOrganization: (organizationId: string) => void;
}

const ORG_UNREAD_DEFAULTS: Record<string, number> = {
  'org-1': 3,
  'org-2': 1,
};

export const useNotificationStore = createDevtoolsStore<NotificationUIState>(
  'NotificationStore',
  (set) => ({
    unreadCount: ORG_UNREAD_DEFAULTS['org-1'],
    isPanelOpen: false,
    filter: 'all',
    setUnreadCount: (unreadCount) => set({ unreadCount }),
    decrementUnreadCount: (by = 1) =>
      set(
        (s) => ({ unreadCount: Math.max(0, s.unreadCount - by) })
      ),
    clearUnreadCount: () => set({ unreadCount: 0 }),
    setPanelOpen: (isPanelOpen) => set({ isPanelOpen }),
    togglePanel: () => set((s) => ({ isPanelOpen: !s.isPanelOpen })),
    setFilter: (filter) => set({ filter }),
    resetForOrganization: (organizationId) => {
      set(
        {
          unreadCount: ORG_UNREAD_DEFAULTS[organizationId] ?? 0,
          isPanelOpen: false,
          filter: 'all',
        }
      );
    },
  })
);
