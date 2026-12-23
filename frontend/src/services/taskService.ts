import type {
  Task,
  TaskRequest,
  TaskStatus
} from '../types/task';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:8082/api';

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.message || `HTTP error ${response.status}`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export function getTasks(): Promise<Task[]> {
  return request<Task[]>('/tasks');
}

export function getTaskById(id: number): Promise<Task> {
  return request<Task>(`/tasks/${id}`);
}

export function createTask(data: TaskRequest): Promise<Task> {
  return request<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateTask(
  id: number,
  data: TaskRequest
): Promise<Task> {
  return request<Task>(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function updateTaskStatus(
  id: number,
  status: TaskStatus
): Promise<Task> {
  return request<Task>(`/tasks/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteTask(id: number): Promise<void> {
  return request<void>(`/tasks/${id}`, {
    method: 'DELETE',
  });
}
