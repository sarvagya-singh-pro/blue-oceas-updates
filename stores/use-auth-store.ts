import { createDevtoolsStore, type AuthUser, type Organization } from './index';

export type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: AuthUser | null;
  organization: Organization | null;
  sessionStatus: SessionStatus;
  setUser: (user: AuthUser | null) => void;
  setOrganization: (organization: Organization | null) => void;
  setSessionStatus: (status: SessionStatus) => void;
  switchOrganization: (organizationId: string) => void;
  reset: () => void;
}

const initialState = {
  user: null,
  organization: null,
  sessionStatus: 'unauthenticated' as SessionStatus,
};

export const useAuthStore = createDevtoolsStore<AuthState>('AuthStore', (set, get) => ({
  ...initialState,
  setUser: (user) => set({ user }),
  setOrganization: (organization) => set({ organization }),
  setSessionStatus: (sessionStatus) => set({ sessionStatus }),
  switchOrganization: (organizationId) => {
    const { organization } = get();
    if (organization?.id === organizationId) return;

    // Org-scoped client stores rehydrate on switch (Phase 3: Clerk will drive this)
    import('./use-workspace-store').then(({ useWorkspaceStore }) => {
      useWorkspaceStore.getState().resetForOrganization(organizationId);
    });
    import('./use-notification-store').then(({ useNotificationStore }) => {
      useNotificationStore.getState().resetForOrganization(organizationId);
    });

    const nextOrg: Organization = { id: organizationId, name: 'Workspace', slug: organizationId, plan: 'growth' as const };
    set({ organization: nextOrg });
  },
  reset: () => set(initialState),
}));
