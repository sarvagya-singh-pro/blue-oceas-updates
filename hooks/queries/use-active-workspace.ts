'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useWorkspaceStore } from '@/stores/use-workspace-store';
import { WorkspaceProfile } from '@/stores/index';

export function useActiveWorkspace() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['active-workspace'],
    queryFn: async () => {
      const response = await fetch('/api/workspaces/active');
      if (!response.ok) {
        throw new Error('Failed to fetch active workspace');
      }
      const result = await response.json();
      if (result.success && result.workspace) {
        return result.workspace as WorkspaceProfile;
      }
      throw new Error(result.message || 'No workspace found');
    },
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
  });

  const setActiveWorkspace = useWorkspaceStore((s) => s.setActiveWorkspace);
  
  // Update the store when data is fetched
  if (data && !isLoading) {
    setActiveWorkspace(data);
  }

  return {
    workspace: data,
    isLoading,
    error,
    refetch,
  };
}

export function useSetActiveWorkspace() {
  const queryClient = useQueryClient();
  const setActiveWorkspace = useWorkspaceStore((s) => s.setActiveWorkspace);

  return useMutation({
    mutationFn: async (workspace: { id: string; name: string; industry: string; stage: string; revenue?: string; growth?: string; customers?: string; teamSize?: string }) => {
      const response = await fetch('/api/workspaces/active', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workspace),
      });
      
      if (!response.ok) {
        throw new Error('Failed to set active workspace');
      }
      
      const result = await response.json();
      return result.workspace as WorkspaceProfile;
    },
    onSuccess: (workspace) => {
      setActiveWorkspace(workspace);
      queryClient.setQueryData(['active-workspace'], workspace);
      queryClient.invalidateQueries({ queryKey: ['active-workspace'] });
    },
  });
}

export function useClearActiveWorkspace() {
  const queryClient = useQueryClient();
  const setActiveWorkspace = useWorkspaceStore((s) => s.setActiveWorkspace);

  return useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/workspaces/active', {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to clear active workspace');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      setActiveWorkspace(null);
      queryClient.setQueryData(['active-workspace'], null);
      queryClient.invalidateQueries({ queryKey: ['active-workspace'] });
    },
  });
}