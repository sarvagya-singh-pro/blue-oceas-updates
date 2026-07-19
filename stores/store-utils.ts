import { create, type StateCreator } from 'zustand';
import { devtools } from 'zustand/middleware';

export const isDev = process.env.NODE_ENV === 'development';

export function createDevtoolsStore<T>(
  name: string,
  initializer: StateCreator<T>
) {
  return create<T>()(devtools(initializer, { name, enabled: isDev }) as StateCreator<T>);
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: 'starter' | 'growth' | 'enterprise';
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'owner' | 'admin' | 'member';
}

export const MOCK_USER: AuthUser = {
  id: 'user-1',
  email: 'alex@acme.com',
  name: 'Alex Chen',
  role: 'admin',
};

export const MOCK_ORGANIZATIONS: Organization[] = [
  { id: 'org-1', name: 'Acme Corporation', slug: 'acme', plan: 'growth' },
  { id: 'org-2', name: 'Blue Ocean Demo', slug: 'demo', plan: 'starter' },
];

export const MOCK_ORGANIZATION = MOCK_ORGANIZATIONS[0];

export interface WorkspaceProfile {
  id: string;
  name: string;
  industry: string;
  stage: string;
  revenue: string;
  growth: string;
  customers: string;
  teamSize: string;
}

export const MOCK_WORKSPACES: Record<string, WorkspaceProfile> = {
  'org-1': {
    id: 'ws-1',
    name: 'Acme Corporation',
    industry: 'Enterprise AI Analytics',
    stage: 'Series B',
    revenue: '$12.4M',
    growth: '+34%',
    customers: '1,247',
    teamSize: '89',
  },
  'org-2': {
    id: 'ws-2',
    name: 'Blue Ocean Demo',
    industry: 'Competitive Intelligence',
    stage: 'Seed',
    revenue: '$1.2M',
    growth: '+89%',
    customers: '42',
    teamSize: '12',
  },
};
