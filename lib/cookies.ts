import { cookies } from 'next/headers';
import { WorkspaceProfile } from '@/stores/index';

const WORKSPACE_COOKIE_NAME = 'active_workspace';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export interface WorkspaceCookieData {
  id: string;
  name: string;
  industry: string;
  stage: string;
  revenue: string;
  growth: string;
  customers: string;
  teamSize: string;
}

export async function setWorkspaceCookie(workspace: WorkspaceProfile): Promise<void> {
  const cookieStore = await cookies();
  const data: WorkspaceCookieData = {
    id: workspace.id,
    name: workspace.name,
    industry: workspace.industry,
    stage: workspace.stage,
    revenue: workspace.revenue || '',
    growth: workspace.growth || '',
    customers: workspace.customers || '',
    teamSize: workspace.teamSize || '',
  };
  
  cookieStore.set(WORKSPACE_COOKIE_NAME, JSON.stringify(data), {
    maxAge: COOKIE_MAX_AGE,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

export async function getWorkspaceCookie(): Promise<WorkspaceProfile | null> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(WORKSPACE_COOKIE_NAME)?.value;
  
  if (!cookieValue) {
    return null;
  }
  
  try {
    const data: WorkspaceCookieData = JSON.parse(cookieValue);
    return {
      id: data.id,
      name: data.name,
      industry: data.industry,
      stage: data.stage,
      revenue: data.revenue,
      growth: data.growth,
      customers: data.customers,
      teamSize: data.teamSize,
    };
  } catch {
    return null;
  }
}

export async function deleteWorkspaceCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(WORKSPACE_COOKIE_NAME);
}