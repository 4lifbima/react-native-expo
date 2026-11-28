import { useQuery } from '@tanstack/react-query';

import { fetchActiveTasks } from '@/features/tasks/api/tasksApi';

export const TASK_QUERY_KEYS = {
  all: ['tasks'] as const,
  active: () => [...TASK_QUERY_KEYS.all, 'active'] as const,
  detail: (taskId: string) => [...TASK_QUERY_KEYS.all, 'detail', taskId] as const,
};

export function useActiveTasks() {
  return useQuery({
    queryKey: TASK_QUERY_KEYS.active(),
    queryFn: ({ signal }) => fetchActiveTasks(signal),
  });
}

