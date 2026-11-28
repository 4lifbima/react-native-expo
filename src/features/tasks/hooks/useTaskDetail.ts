import { useQuery } from '@tanstack/react-query';

import { fetchTaskDetail } from '@/features/tasks/api/tasksApi';
import { TASK_QUERY_KEYS } from '@/features/tasks/hooks/useActiveTasks';

export function useTaskDetail(taskId: string | null) {
  return useQuery({
    queryKey: TASK_QUERY_KEYS.detail(taskId ?? ''),
    queryFn: ({ signal }) => fetchTaskDetail(taskId ?? '', signal),
    enabled: Boolean(taskId),
  });
}

