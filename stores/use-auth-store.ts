import { createDevtoolsStore, MOCK_ORGANIZATION, MOCK_USER, type AuthUser, type Organization } from './store-utils';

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
  user: MOCK_USER,
  organization: MOCK_ORGANIZATION,
  sessionStatus: 'authenticated' as SessionStatus,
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

    const nextOrg =
      organizationId === MOCK_ORGANIZATION.id
        ? MOCK_ORGANIZATION
        : { id: organizationId, name: 'Blue Ocean Demo', slug: 'demo', plan: 'starter' as const };

    set({ organization: nextOrg });
  },
  reset: () => set(initialState),
}));
