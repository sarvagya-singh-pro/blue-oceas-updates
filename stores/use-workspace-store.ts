import { createDevtoolsStore, type WorkspaceProfile } from './index';

interface WorkspaceState {
  activeWorkspace: WorkspaceProfile | null;
  isSwitcherOpen: boolean;
  setActiveWorkspace: (workspace: WorkspaceProfile | null) => void;
  openSwitcher: () => void;
  closeSwitcher: () => void;
  toggleSwitcher: () => void;
  resetForOrganization: (organizationId: string) => void;
}

export const useWorkspaceStore = createDevtoolsStore<WorkspaceState>(
  'WorkspaceStore',
  (set) => ({
    activeWorkspace: null,
    isSwitcherOpen: false,
    setActiveWorkspace: (activeWorkspace) =>
      set({ activeWorkspace }),
    openSwitcher: () => set({ isSwitcherOpen: true }),
    closeSwitcher: () => set({ isSwitcherOpen: false }),
    toggleSwitcher: () =>
      set((s) => ({ isSwitcherOpen: !s.isSwitcherOpen })),
    resetForOrganization: (organizationId) => {
      const workspace = null;
      set({ activeWorkspace: workspace, isSwitcherOpen: false });
    },
  })
);
