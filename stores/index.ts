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

export interface WorkspaceProfile {
  id: string;
  name: string;
  industry: string;
  stage: string;
  revenue?: string;
  growth?: string;
  customers?: string;
  teamSize?: string;
}


