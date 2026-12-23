import { apiRequest } from './apiClient'
import type {
  Task,
  TaskRequest,
  TaskStatus
} from '../types/task';

export function getTasks(): Promise<Task[]> {
  return apiRequest<Task[]>('/tasks');
}

export function getTaskById(id: number): Promise<Task> {
  return apiRequest<Task>(`/tasks/${id}`);
}

export function createTask(data: TaskRequest): Promise<Task> {
  return apiRequest<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateTask(
  id: number,
  data: TaskRequest
): Promise<Task> {
  return apiRequest<Task>(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function updateTaskStatus(
  id: number,
  status: TaskStatus
): Promise<Task> {
  return apiRequest<Task>(`/tasks/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteTask(id: number): Promise<void> {
  return apiRequest<void>(`/tasks/${id}`, {
    method: 'DELETE',
  });
}
