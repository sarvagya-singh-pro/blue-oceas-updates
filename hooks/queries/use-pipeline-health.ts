'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPipelineHealth,
  getPipelineRunHistory,
  triggerPipelineRun,
  getPipelineSources,
  type PipelineHealth,
  type PipelineRunRecord,
} from '@/lib/api/pipeline-health';
import { queryKeys, STALE_TIMES } from '@/lib/query/query-keys';

export function usePipelineHealth() {
  return useQuery({
    queryKey: queryKeys.pipeline.health,
    queryFn: getPipelineHealth,
    staleTime: STALE_TIMES.pipelineHealth,
  });
}

export function usePipelineRunHistory(source?: string) {
  return useQuery({
    queryKey: queryKeys.pipeline.history(source),
    queryFn: () => getPipelineRunHistory(source),
    staleTime: STALE_TIMES.pipelineHistory,
    enabled: true,
  });
}

export function usePipelineSources() {
  return useQuery({
    queryKey: queryKeys.pipeline.sources,
    queryFn: getPipelineSources,
    staleTime: STALE_TIMES.static,
  });
}

export function useTriggerPipelineRun() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (source: string) => triggerPipelineRun(source),
    onSuccess: () => {
      // Invalidate both health and history after a trigger
      queryClient.invalidateQueries({ queryKey: queryKeys.pipeline.health });
      queryClient.invalidateQueries({ queryKey: queryKeys.pipeline.history() });
    },
  });
}