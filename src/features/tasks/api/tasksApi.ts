import { ENV } from '@/config/env';
import { MOCK_TASK_DTOS } from '@/features/tasks/api/mockTasks';
import { mapTaskDtoToTask } from '@/features/tasks/schemas/taskSchemas';
import { Task, TaskApiDto } from '@/features/tasks/types/task.types';
import { apiRequest } from '@/lib/api-client';
import { AppApiError } from '@/types/api.types';

type ActiveTasksResponse =
  | TaskApiDto[]
  | { tasks?: TaskApiDto[]; data?: TaskApiDto[] | TaskApiDto }
  | TaskApiDto;

type TaskDetailResponse = TaskApiDto | { task?: TaskApiDto; data?: TaskApiDto };

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function extractTaskList(payload: ActiveTasksResponse): TaskApiDto[] {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && typeof payload === 'object') {
    if ('tasks' in payload && Array.isArray(payload.tasks)) {
      return payload.tasks;
    }
    if ('data' in payload) {
      if (Array.isArray(payload.data)) {
        return payload.data;
      }
      if (payload.data && typeof payload.data === 'object' && 'id' in payload.data) {
        return [payload.data];
      }
    }
    if ('id' in payload) {
      return [payload];
    }
  }
  return [];
}

function extractSingleTask(payload: TaskDetailResponse): TaskApiDto | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }
  if ('task' in payload && payload.task) {
    return payload.task;
  }
  if ('data' in payload && payload.data) {
    return payload.data;
  }
  if ('id' in payload) {
    return payload;
  }
  return null;
}

export async function fetchActiveTasks(signal?: AbortSignal): Promise<Task[]> {
  if (ENV.useMockApi) {
    await delay(280);
    return MOCK_TASK_DTOS.map(mapTaskDtoToTask);
  }

  const response = await apiRequest<ActiveTasksResponse>('/api/tasks/active', {
    method: 'GET',
    signal,
  });

  return extractTaskList(response).map(mapTaskDtoToTask);
}

export async function fetchTaskDetail(
  taskId: string,
  signal?: AbortSignal
): Promise<Task> {
  if (ENV.useMockApi) {
    await delay(200);
    const found = MOCK_TASK_DTOS.find((item) => item.id === taskId);
    if (!found) {
      throw new AppApiError({
        code: 'NOT_FOUND',
        status: 404,
        message: 'Tugas yang Anda cari tidak ditemukan atau sudah tidak tersedia.',
        retryable: false,
      });
    }
    return mapTaskDtoToTask(found);
  }

  const response = await apiRequest<TaskDetailResponse>(
    `/api/tasks/${encodeURIComponent(taskId)}`,
    {
      method: 'GET',
      signal,
    }
  );

  const taskDto = extractSingleTask(response);
  if (!taskDto) {
    throw new AppApiError({
      code: 'NOT_FOUND',
      status: 404,
      message: 'Detail tugas tidak ditemukan.',
      retryable: false,
    });
  }

  return mapTaskDtoToTask(taskDto);
}

