import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ActivityInput, ProjectInput, projectApi } from './client';

export const projectKeys = {
  all: ['projects'] as const,
  page: (page: number) => ['projects', page] as const,
  detail: (projectId: string) => ['project', projectId] as const,
  evm: (projectId: string) => ['project', projectId, 'evm'] as const,
  activity: (projectId: string, activityId: string) =>
    ['project', projectId, 'activity', activityId] as const,
};

export function useProjects(page: number) {
  return useQuery({
    queryKey: projectKeys.page(page),
    queryFn: () => projectApi.list(page, 20),
  });
}

export function useProject(projectId: string) {
  return useQuery({
    queryKey: projectKeys.detail(projectId),
    queryFn: () => projectApi.get(projectId),
    enabled: Boolean(projectId),
  });
}

export function useProjectEvm(projectId: string) {
  return useQuery({
    queryKey: projectKeys.evm(projectId),
    queryFn: () => projectApi.evm(projectId),
    enabled: Boolean(projectId),
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });
}

export function useActivity(projectId: string, activityId: string) {
  return useQuery({
    queryKey: projectKeys.activity(projectId, activityId),
    queryFn: () => projectApi.getActivity(projectId, activityId),
    enabled: Boolean(projectId && activityId),
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectInput) => projectApi.create(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: projectKeys.all }),
  });
}

export function useUpdateProject(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectInput) => projectApi.update(projectId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all });
      queryClient.invalidateQueries({
        queryKey: projectKeys.detail(projectId),
      });
      queryClient.invalidateQueries({ queryKey: projectKeys.evm(projectId) });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => projectApi.delete(projectId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: projectKeys.all }),
  });
}

export function useCreateActivity(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ActivityInput) =>
      projectApi.createActivity(projectId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: projectKeys.evm(projectId) }),
  });
}

export function useUpdateActivity(projectId: string, activityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ActivityInput) =>
      projectApi.updateActivity(projectId, activityId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.evm(projectId) });
      queryClient.invalidateQueries({
        queryKey: projectKeys.activity(projectId, activityId),
      });
    },
  });
}

export function useDeleteActivity(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (activityId: string) =>
      projectApi.deleteActivity(projectId, activityId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: projectKeys.evm(projectId) }),
  });
}
